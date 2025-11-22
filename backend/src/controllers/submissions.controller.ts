import { Request, Response } from 'express';
import pool from '../config/database';

// Retry timeout in minutes (currently 1 minute for testing, will be 720 minutes = 12 hours in production)
const RETRY_TIMEOUT_MINUTES = 1; // TODO: Change to 720 (12 hours) in production

export class SubmissionsController {
  async submit(req: Request, res: Response): Promise<void> {
    try {
      const { project_id } = req.body;
      const user_id = req.user?.userId;

      if (!project_id) {
        res.status(400).json({ error: 'Project ID is required' });
        return;
      }

      // Check if already submitted
      const existingSubmission = await pool.query(
        'SELECT * FROM submissions WHERE user_id = $1 AND project_id = $2',
        [user_id, project_id]
      );

      if (existingSubmission.rows.length > 0) {
        const submission = existingSubmission.rows[0];
        
        // If rejected, check if retry timeout has passed
        if (submission.status === 'rejected') {
          // Check if validation_date is null
          if (!submission.validation_date) {
            console.warn('⚠️  Rejected submission has no validation_date, allowing immediate retry');
            // Allow retry immediately if no validation date
          } else {
            const rejectionTime = new Date(submission.validation_date);
            const currentTime = new Date();
            const minutesSinceRejection = (currentTime.getTime() - rejectionTime.getTime()) / (1000 * 60);
            
            console.log('🔍 Retry check:', {
              validation_date: submission.validation_date,
              rejectionTime: rejectionTime.toISOString(),
              currentTime: currentTime.toISOString(),
              minutesSinceRejection,
              RETRY_TIMEOUT_MINUTES
            });
            
            if (minutesSinceRejection < RETRY_TIMEOUT_MINUTES) {
              const secondsRemaining = Math.ceil((RETRY_TIMEOUT_MINUTES - minutesSinceRejection) * 60);
              res.status(400).json({ 
                error: `Cannot resubmit yet. Please wait ${secondsRemaining} more second(s).` 
              });
              return;
            }
          }
          
          // Update existing rejected submission to resubmit
          const result = await pool.query(
            `UPDATE submissions 
             SET status = 'submitted',
                 submission_date = CURRENT_TIMESTAMP,
                 validated_by = NULL,
                 validation_date = NULL,
                 stars_earned = 0,
                 feedback = NULL
             WHERE user_id = $1 AND project_id = $2
             RETURNING *`,
            [user_id, project_id]
          );
          
          res.status(201).json({ submission: result.rows[0] });
          return;
        }
        
        // If already submitted or validated, return error
        res.status(400).json({ error: 'Project already submitted' });
        return;
      }

      const result = await pool.query(
        `INSERT INTO submissions (user_id, project_id, status)
         VALUES ($1, $2, 'submitted')
         RETURNING *`,
        [user_id, project_id]
      );

      res.status(201).json({ submission: result.rows[0] });
    } catch (error) {
      console.error('Submit project error:', error);
      res.status(500).json({ error: 'Failed to submit project' });
    }
  }

  async getAllSubmissions(req: Request, res: Response): Promise<void> {
    try {
      const query = `
        SELECT 
          s.*,
          u.login42 as user_login,
          u.display_name as user_name,
          u.avatar_url as user_avatar,
          p.title as project_title,
          p.star_reward,
          v.display_name as validator_name
        FROM submissions s
        JOIN users u ON s.user_id = u.id
        JOIN projects p ON s.project_id = p.id
        LEFT JOIN users v ON s.validated_by = v.id
        ORDER BY s.submission_date DESC
      `;

      const result = await pool.query(query);
      res.json({ submissions: result.rows });
    } catch (error) {
      console.error('Get submissions error:', error);
      res.status(500).json({ error: 'Failed to fetch submissions' });
    }
  }

  async getPendingSubmissions(req: Request, res: Response): Promise<void> {
    try {
      const masterId = req.user?.userId;

      const query = `
        SELECT 
          s.*,
          u.login42 as user_login,
          u.display_name as user_name,
          u.avatar_url as user_avatar,
          p.title as project_title,
          p.star_reward
        FROM submissions s
        JOIN users u ON s.user_id = u.id
        JOIN projects p ON s.project_id = p.id
        WHERE s.status = 'submitted'
          AND s.user_id != $1
        ORDER BY s.submission_date ASC
      `;

      const result = await pool.query(query, [masterId]);
      res.json({ submissions: result.rows });
    } catch (error) {
      console.error('Get pending submissions error:', error);
      res.status(500).json({ error: 'Failed to fetch pending submissions' });
    }
  }

  async validate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { stars_earned, feedback } = req.body;
      const masterId = req.user?.userId;

      // Get submission details
      const submissionResult = await pool.query(
        'SELECT * FROM submissions WHERE id = $1',
        [id]
      );

      if (submissionResult.rows.length === 0) {
        res.status(404).json({ error: 'Submission not found' });
        return;
      }

      const submission = submissionResult.rows[0];

      // Prevent masters from validating their own submissions
      if (submission.user_id === masterId) {
        res.status(403).json({ error: 'You cannot validate your own submission' });
        return;
      }

      // Update submission
      await pool.query(
        `UPDATE submissions 
         SET status = 'validated',
             validated_by = $1,
             stars_earned = $2,
             validation_date = CURRENT_TIMESTAMP,
             feedback = $3
         WHERE id = $4`,
        [masterId, stars_earned, feedback, id]
      );

      // Update user stars
      await pool.query(
        'UPDATE users SET stars = stars + $1 WHERE id = $2',
        [stars_earned, submission.user_id]
      );

      res.json({ message: 'Submission validated successfully' });
    } catch (error) {
      console.error('Validate submission error:', error);
      res.status(500).json({ error: 'Failed to validate submission' });
    }
  }

  async reject(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { feedback } = req.body;
      const masterId = req.user?.userId;

      // Get submission details first
      const submissionResult = await pool.query(
        'SELECT * FROM submissions WHERE id = $1',
        [id]
      );

      if (submissionResult.rows.length === 0) {
        res.status(404).json({ error: 'Submission not found' });
        return;
      }

      const submission = submissionResult.rows[0];

      // Prevent masters from rejecting their own submissions
      if (submission.user_id === masterId) {
        res.status(403).json({ error: 'You cannot reject your own submission' });
        return;
      }

      const result = await pool.query(
        `UPDATE submissions 
         SET status = 'rejected',
             validated_by = $1,
             validation_date = CURRENT_TIMESTAMP,
             feedback = $2
         WHERE id = $3
         RETURNING *`,
        [masterId, feedback, id]
      );

      res.json({ message: 'Submission rejected' });
    } catch (error) {
      console.error('Reject submission error:', error);
      res.status(500).json({ error: 'Failed to reject submission' });
    }
  }

  async getMySubmissions(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      const query = `
        SELECT 
          s.*,
          p.title as project_title,
          p.star_reward,
          v.display_name as validator_name
        FROM submissions s
        JOIN projects p ON s.project_id = p.id
        LEFT JOIN users v ON s.validated_by = v.id
        WHERE s.user_id = $1
        ORDER BY s.submission_date DESC
      `;

      const result = await pool.query(query, [userId]);
      res.json({ submissions: result.rows });
    } catch (error) {
      console.error('Get my submissions error:', error);
      res.status(500).json({ error: 'Failed to fetch submissions' });
    }
  }
}

export default new SubmissionsController();
