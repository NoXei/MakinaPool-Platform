import { Request, Response } from 'express';
import pool from '../config/database';

export class SubmissionsController {
  // Validate a single module submission
  async validateModule(req: Request, res: Response): Promise<void> {
    try {
      const { module_id } = req.params;
      const { passed, feedback } = req.body;
      const masterId = req.user?.userId;

      if (typeof passed !== 'boolean') {
        res.status(400).json({ error: 'passed must be a boolean' });
        return;
      }

      // Start transaction
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        // Get module subscription
        const subResult = await client.query(
          `SELECT ms.*, m.project_id, m.title as module_title, u.display_name as user_name
           FROM module_subscriptions ms
           JOIN modules m ON ms.module_id = m.id
           JOIN users u ON ms.user_id = u.id
           WHERE ms.module_id = $1 AND ms.status = 'submitted'`,
          [module_id]
        );

        if (subResult.rows.length === 0) {
          await client.query('ROLLBACK');
          res.status(404).json({ error: 'No submitted module found' });
          return;
        }

        const subscription = subResult.rows[0];

        // Prevent self-validation
        if (subscription.user_id === masterId) {
          await client.query('ROLLBACK');
          res.status(403).json({ error: 'You cannot validate your own module submission' });
          return;
        }

        if (passed) {
          // Update subscription to validated
          await client.query(
            `UPDATE module_subscriptions 
             SET status = 'validated',
                 validated_at = CURRENT_TIMESTAMP,
                 validation_feedback = $1
             WHERE module_id = $2`,
            [feedback || null, module_id]
          );

          // Award 1 star to the user
          await client.query(
            'UPDATE users SET stars = stars + 1 WHERE id = $1',
            [subscription.user_id]
          );

          // Check if all modules of this project are now validated
          const allModulesResult = await client.query(
            `SELECT COUNT(*) as total,
                    SUM(CASE WHEN ms.status = 'validated' THEN 1 ELSE 0 END) as validated
             FROM modules m
             LEFT JOIN module_subscriptions ms ON m.id = ms.module_id
             WHERE m.project_id = $1`,
            [subscription.project_id]
          );

          const { total, validated } = allModulesResult.rows[0];
          
          // If all modules validated, create project submission for showcase review
          if (parseInt(total) === parseInt(validated)) {
            // Check if project_submission already exists for this project
            const existingSubmission = await client.query(
              'SELECT id FROM project_submissions WHERE project_id = $1',
              [subscription.project_id]
            );

            // Only create project submission if none exists (one project completion ever)
            if (existingSubmission.rows.length === 0) {
              await client.query(
                `INSERT INTO project_submissions (project_id, status, submitted_at)
                 VALUES ($1, 'pending_validation', CURRENT_TIMESTAMP)`,
                [subscription.project_id]
              );
            }
          }
        } else {
          // Reject module
          if (!feedback || feedback.trim() === '') {
            await client.query('ROLLBACK');
            res.status(400).json({ error: 'Feedback is required for rejections' });
            return;
          }

          await client.query(
            `UPDATE module_subscriptions 
             SET status = 'rejected',
                 validated_at = CURRENT_TIMESTAMP,
                 validation_feedback = $1
             WHERE module_id = $2`,
            [feedback, module_id]
          );
        }

        await client.query('COMMIT');
        res.json({ 
          message: `Module ${passed ? 'validated' : 'rejected'} successfully`,
          passed
        });
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('Validate module error:', error);
      res.status(500).json({ error: 'Failed to validate module' });
    }
  }

  // Validate a complete project (showcase review)
  async validateProject(req: Request, res: Response): Promise<void> {
    try {
      const { project_id } = req.params;
      const { passed, feedback } = req.body;
      const masterId = req.user?.userId;

      if (typeof passed !== 'boolean') {
        res.status(400).json({ error: 'passed must be a boolean' });
        return;
      }

      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        // Get pending project submission
        const projectResult = await client.query(
          'SELECT * FROM project_submissions WHERE project_id = $1 AND status = $2 ORDER BY submitted_at DESC LIMIT 1',
          [project_id, 'pending_validation']
        );

        if (projectResult.rows.length === 0) {
          await client.query('ROLLBACK');
          res.status(404).json({ error: 'No pending project submission found' });
          return;
        }

        const projectSubmission = projectResult.rows[0];

        // Verify all modules are validated
        const modulesCheck = await client.query(
          `SELECT COUNT(*) as total,
                  SUM(CASE WHEN ms.status = 'validated' THEN 1 ELSE 0 END) as validated
           FROM modules m
           LEFT JOIN module_subscriptions ms ON m.id = ms.module_id
           WHERE m.project_id = $1`,
          [project_id]
        );

        const { total, validated } = modulesCheck.rows[0];
        if (parseInt(total) !== parseInt(validated)) {
          await client.query('ROLLBACK');
          res.status(400).json({ error: 'Not all modules are validated yet' });
          return;
        }

        // Update project submission
        const finalStatus = passed ? 'validated' : 'rejected';
        await client.query(
          `UPDATE project_submissions
           SET status = $1,
               validated_by = $2,
               validated_at = CURRENT_TIMESTAMP,
               validation_feedback = $3
           WHERE id = $4`,
          [finalStatus, masterId, feedback || null, projectSubmission.id]
        );

        // Award bonus star to all team members if project passed
        if (passed) {
          await client.query(
            `UPDATE users
             SET stars = stars + 1
             WHERE id IN (
               SELECT ms.user_id
               FROM module_subscriptions ms
               JOIN modules m ON ms.module_id = m.id
               WHERE m.project_id = $1 AND ms.status = 'validated'
             )`,
            [project_id]
          );
        }

        await client.query('COMMIT');
        res.json({ 
          message: `Project ${passed ? 'validated' : 'rejected'} successfully${passed ? '. Bonus star awarded to all team members!' : ''}`,
          status: finalStatus
        });
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('Validate project error:', error);
      res.status(500).json({ error: 'Failed to validate project' });
    }
  }

  // Get all module submissions (individual modules pending validation)
  async getModuleSubmissions(req: Request, res: Response): Promise<void> {
    try {
      const query = `
        SELECT 
          ms.id as submission_id,
          ms.module_id,
          ms.user_id,
          ms.status,
          ms.submitted_at,
          m.title as module_title,
          m.display_order,
          p.id as project_id,
          p.title as project_title,
          u.login42 as user_login,
          u.display_name as user_name,
          u.avatar_url as user_avatar
        FROM module_subscriptions ms
        JOIN modules m ON ms.module_id = m.id
        JOIN projects p ON m.project_id = p.id
        JOIN users u ON ms.user_id = u.id
        WHERE ms.status = 'submitted'
        ORDER BY ms.submitted_at ASC
      `;

      const result = await pool.query(query);
      res.json({ submissions: result.rows });
    } catch (error) {
      console.error('Get module submissions error:', error);
      res.status(500).json({ error: 'Failed to fetch module submissions' });
    }
  }

  // Get all project submissions (completed projects pending showcase review)
  async getProjectSubmissions(req: Request, res: Response): Promise<void> {
    try {
      const query = `
        SELECT 
          ps.*,
          p.title as project_title,
          p.description as project_description,
          v.display_name as validator_name,
          json_agg(
            json_build_object(
              'module_id', m.id,
              'module_title', m.title,
              'display_order', m.display_order,
              'user_id', ms.user_id,
              'user_login', u.login42,
              'user_name', u.display_name,
              'user_avatar', u.avatar_url,
              'validated_at', ms.validated_at,
              'validation_feedback', ms.validation_feedback
            ) ORDER BY m.display_order
          ) as team_members
        FROM project_submissions ps
        JOIN projects p ON ps.project_id = p.id
        LEFT JOIN users v ON ps.validated_by = v.id
        JOIN modules m ON m.project_id = p.id
        JOIN module_subscriptions ms ON ms.module_id = m.id AND ms.status = 'validated'
        LEFT JOIN users u ON ms.user_id = u.id
        WHERE ps.status = 'pending_validation'
        GROUP BY ps.id, p.title, p.description, v.display_name
        ORDER BY ps.submitted_at ASC
      `;

      const result = await pool.query(query);
      res.json({ submissions: result.rows });
    } catch (error) {
      console.error('Get project submissions error:', error);
      res.status(500).json({ error: 'Failed to fetch project submissions' });
    }
  }

  async getAllSubmissions(req: Request, res: Response): Promise<void> {
    try {
      // Return both module and project submissions for admin overview
      const moduleQuery = `
        SELECT 
          'module' as type,
          ms.id as submission_id,
          ms.module_id,
          ms.user_id,
          ms.status,
          ms.submitted_at,
          ms.validated_at,
          ms.validation_feedback,
          m.title as module_title,
          p.id as project_id,
          p.title as project_title,
          u.login42 as user_login,
          u.display_name as user_name
        FROM module_subscriptions ms
        JOIN modules m ON ms.module_id = m.id
        JOIN projects p ON m.project_id = p.id
        JOIN users u ON ms.user_id = u.id
        WHERE ms.status IN ('submitted', 'validated', 'rejected')
        ORDER BY ms.submitted_at DESC
      `;

      const projectQuery = `
        SELECT 
          'project' as type,
          ps.id as submission_id,
          ps.project_id,
          ps.status,
          ps.submitted_at,
          ps.validated_at,
          ps.validation_feedback,
          p.title as project_title,
          v.display_name as validator_name
        FROM project_submissions ps
        JOIN projects p ON ps.project_id = p.id
        LEFT JOIN users v ON ps.validated_by = v.id
        ORDER BY ps.submitted_at DESC
      `;

      const [moduleResult, projectResult] = await Promise.all([
        pool.query(moduleQuery),
        pool.query(projectQuery)
      ]);

      res.json({ 
        module_submissions: moduleResult.rows,
        project_submissions: projectResult.rows
      });
    } catch (error) {
      console.error('Get submissions error:', error);
      res.status(500).json({ error: 'Failed to fetch submissions' });
    }
  }

  async getPendingSubmissions(req: Request, res: Response): Promise<void> {
    try {
      // Deprecated: Use getModuleSubmissions() and getProjectSubmissions() instead
      res.status(410).json({ 
        error: 'This endpoint is deprecated. Use /api/submissions/modules and /api/submissions/projects instead' 
      });
    } catch (error) {
      console.error('Get pending submissions error:', error);
      res.status(500).json({ error: 'Failed to fetch pending submissions' });
    }
  }
}

export default new SubmissionsController();
