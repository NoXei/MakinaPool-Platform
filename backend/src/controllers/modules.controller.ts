import { Request, Response } from 'express';
import pool from '../config/database';
import * as fs from 'fs';
import * as path from 'path';

export class ModulesController {
  // Get all modules for a project with subscription status
  async getProjectModules(req: Request, res: Response): Promise<void> {
    try {
      const { project_id } = req.params;
      const user_id = req.user?.userId;

      const query = `
        SELECT 
          m.*,
          ms.id as subscription_id,
          ms.user_id as subscriber_id,
          ms.status as subscription_status,
          ms.subscribed_at,
          ms.submitted_at,
          ms.validated_at,
          ms.validation_feedback,
          u.display_name as subscriber_name,
          u.avatar_url as subscriber_avatar,
          u.login42 as subscriber_login
        FROM modules m
        LEFT JOIN module_subscriptions ms ON m.id = ms.module_id
        LEFT JOIN users u ON ms.user_id = u.id
        WHERE m.project_id = $1
        ORDER BY m.display_order ASC
      `;

      const result = await pool.query(query, [project_id]);

      // Read markdown content for each module
      const modulesWithContent = result.rows.map((module) => {
        // In production, __dirname is /app/dist/controllers, so we need to go up to /app
        // and then access src/data
        const filePath = path.join(
          __dirname,
          '../../src/data',
          module.description_file_path
        );

        let description_markdown = '';
        if (fs.existsSync(filePath)) {
          description_markdown = fs.readFileSync(filePath, 'utf-8');
        } else {
          console.warn(`⚠️  Module markdown file not found: ${filePath}`);
          description_markdown = `# ${module.title}\n\n_Module content not available._`;
        }

        // Create properly nested subscription object if it exists
        const subscription = module.subscription_id ? {
          user_id: module.subscriber_id,
          user_login: module.subscriber_login,
          user_name: module.subscriber_name,
          user_avatar: module.subscriber_avatar,
          status: module.subscription_status,
          subscribed_at: module.subscribed_at,
          submitted_at: module.submitted_at,
          validated_at: module.validated_at,
          validation_feedback: module.validation_feedback,
        } : null;

        return {
          id: module.id,
          project_id: module.project_id,
          title: module.title,
          description: module.description,
          display_order: module.display_order,
          description_file_path: module.description_file_path,
          description_markdown,
          subscription,
          is_subscribed_by_current_user: module.subscriber_id === user_id,
        };
      });

      res.json({ modules: modulesWithContent });
    } catch (error) {
      console.error('Get project modules error:', error);
      res.status(500).json({ error: 'Failed to fetch project modules' });
    }
  }

  // Subscribe to a module
  async subscribeToModule(req: Request, res: Response): Promise<void> {
    try {
      const { module_id } = req.params;
      const user_id = req.user?.userId;

      // Check if user already has an active subscription
      const activeSubscription = await pool.query(
        `SELECT ms.*, m.title as module_title, p.title as project_title
         FROM module_subscriptions ms
         JOIN modules m ON ms.module_id = m.id
         JOIN projects p ON m.project_id = p.id
         WHERE ms.user_id = $1 
         AND ms.status IN ('subscribed', 'submitted', 'not_submitted')`,
        [user_id]
      );

      if (activeSubscription.rows.length > 0) {
        const existing = activeSubscription.rows[0];
        res.status(400).json({
          error: `You are already subscribed to "${existing.module_title}" in "${existing.project_title}". Complete or unsubscribe from it first.`,
        });
        return;
      }

      // Check if module is already subscribed by someone else
      const moduleCheck = await pool.query(
        `SELECT ms.*, m.title as module_title, u.display_name
         FROM module_subscriptions ms
         JOIN modules m ON ms.module_id = m.id
         JOIN users u ON ms.user_id = u.id
         WHERE ms.module_id = $1 
         AND ms.status IN ('subscribed', 'submitted', 'not_submitted')`,
        [module_id]
      );

      if (moduleCheck.rows.length > 0) {
        const subscriber = moduleCheck.rows[0];
        res.status(400).json({
          error: `This module is already subscribed by ${subscriber.display_name}`,
        });
        return;
      }

      // Create subscription
      const result = await pool.query(
        `INSERT INTO module_subscriptions (module_id, user_id, status, subscribed_at)
         VALUES ($1, $2, 'subscribed', CURRENT_TIMESTAMP)
         RETURNING *`,
        [module_id, user_id]
      );

      res.status(201).json({ subscription: result.rows[0] });
    } catch (error) {
      console.error('Subscribe to module error:', error);
      res.status(500).json({ error: 'Failed to subscribe to module' });
    }
  }

  // Unsubscribe from a module
  async unsubscribeFromModule(req: Request, res: Response): Promise<void> {
    try {
      const { module_id } = req.params;
      const user_id = req.user?.userId;

      // Get subscription
      const subscription = await pool.query(
        'SELECT * FROM module_subscriptions WHERE module_id = $1 AND user_id = $2',
        [module_id, user_id]
      );

      if (subscription.rows.length === 0) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      const sub = subscription.rows[0];

      // Only allow unsubscribe if status is 'subscribed' (not yet submitted)
      // OR if it's been rejected (to allow retry after cooldown)
      if (sub.status !== 'subscribed' && sub.status !== 'rejected') {
        res.status(400).json({
          error: `Cannot unsubscribe after submitting. You can only unsubscribe before submission.`,
        });
        return;
      }

      // Delete subscription
      await pool.query(
        'DELETE FROM module_subscriptions WHERE module_id = $1 AND user_id = $2',
        [module_id, user_id]
      );

      res.json({ message: 'Successfully unsubscribed from module' });
    } catch (error) {
      console.error('Unsubscribe from module error:', error);
      res.status(500).json({ error: 'Failed to unsubscribe from module' });
    }
  }

  // Submit a module
  async submitModule(req: Request, res: Response): Promise<void> {
    try {
      const { module_id } = req.params;
      const user_id = req.user?.userId;

      // Get subscription and module info
      const subscription = await pool.query(
        `SELECT ms.*, m.project_id
         FROM module_subscriptions ms
         JOIN modules m ON ms.module_id = m.id
         WHERE ms.module_id = $1 AND ms.user_id = $2`,
        [module_id, user_id]
      );

      if (subscription.rows.length === 0) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      const sub = subscription.rows[0];

      // Check if module was rejected and enforce 2-day timeout
      if (sub.status === 'rejected' && sub.validated_at) {
        const rejectedAt = new Date(sub.validated_at);
        const now = new Date();
        const daysSinceRejection = (now.getTime() - rejectedAt.getTime()) / (1000 * 60 * 60 * 24);

        if (daysSinceRejection < 2) {
          const hoursRemaining = Math.ceil((2 * 24) - (daysSinceRejection * 24));
          res.status(400).json({
            error: `Must wait 2 days before resubmitting after rejection. ${hoursRemaining} hour(s) remaining.`,
          });
          return;
        }
      }

      // Update subscription status to submitted
      await pool.query(
        `UPDATE module_subscriptions 
         SET status = 'submitted', submitted_at = CURRENT_TIMESTAMP
         WHERE module_id = $1 AND user_id = $2`,
        [module_id, user_id]
      );

      res.json({ message: 'Module submitted successfully' });
    } catch (error) {
      console.error('Submit module error:', error);
      res.status(500).json({ error: 'Failed to submit module' });
    }
  }

  // File empty submission for a module
  async fileEmptySubmission(req: Request, res: Response): Promise<void> {
    try {
      const { module_id } = req.params;
      const user_id = req.user?.userId;

      // Get subscription and module info
      const subscription = await pool.query(
        `SELECT ms.*, m.project_id
         FROM module_subscriptions ms
         JOIN modules m ON ms.module_id = m.id
         WHERE ms.module_id = $1 AND ms.user_id = $2`,
        [module_id, user_id]
      );

      if (subscription.rows.length === 0) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      const sub = subscription.rows[0];

      // Check if at least 4 other modules are submitted
      const submittedCount = await pool.query(
        `SELECT COUNT(*) as count
         FROM modules m
         JOIN module_subscriptions ms ON m.id = ms.module_id
         WHERE m.project_id = $1 
         AND m.id != $2
         AND ms.status = 'submitted'`,
        [sub.project_id, module_id]
      );

      if (parseInt(submittedCount.rows[0].count) < 4) {
        res.status(400).json({
          error: 'At least 4 other modules must be submitted before filing an empty submission',
        });
        return;
      }

      // Update subscription status to not_submitted
      await pool.query(
        `UPDATE module_subscriptions 
         SET status = 'not_submitted', submitted_at = CURRENT_TIMESTAMP
         WHERE module_id = $1 AND user_id = $2`,
        [module_id, user_id]
      );

      // Check if all 6 modules are ready for validation
      const projectModulesCheck = await pool.query(
        `SELECT COUNT(*) as total,
                SUM(CASE WHEN ms.status IN ('submitted', 'not_submitted') THEN 1 ELSE 0 END) as ready
         FROM modules m
         LEFT JOIN module_subscriptions ms ON m.id = ms.module_id
         WHERE m.project_id = $1`,
        [sub.project_id]
      );

      const { total, ready } = projectModulesCheck.rows[0];

      // If all 6 modules are submitted or not_submitted, create project submission
      if (parseInt(total) === 6 && parseInt(ready) === 6) {
        await pool.query(
          `INSERT INTO project_submissions (project_id, status, submitted_at)
           VALUES ($1, 'pending_validation', CURRENT_TIMESTAMP)
           ON CONFLICT (project_id) DO UPDATE
           SET status = 'pending_validation', submitted_at = CURRENT_TIMESTAMP`,
          [sub.project_id]
        );
      }

      res.json({ message: 'Empty submission filed successfully' });
    } catch (error) {
      console.error('File empty submission error:', error);
      res.status(500).json({ error: 'Failed to file empty submission' });
    }
  }

  // Admin-only: Force unsubscribe a user from a module
  async forceUnsubscribe(req: Request, res: Response): Promise<void> {
    try {
      const { module_id, user_id } = req.params;

      // Delete subscription
      const result = await pool.query(
        'DELETE FROM module_subscriptions WHERE module_id = $1 AND user_id = $2 RETURNING *',
        [module_id, user_id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Subscription not found' });
        return;
      }

      res.json({ message: 'User unsubscribed successfully', subscription: result.rows[0] });
    } catch (error) {
      console.error('Force unsubscribe error:', error);
      res.status(500).json({ error: 'Failed to unsubscribe user' });
    }
  }

  // Admin-only: Update module metadata or markdown content
  async updateModule(req: Request, res: Response): Promise<void> {
    try {
      const { module_id } = req.params;
      const { description_markdown, title, description_file_path } = req.body;

      // Fetch existing module
      const moduleResult = await pool.query('SELECT * FROM modules WHERE id = $1', [module_id]);
      if (moduleResult.rows.length === 0) {
        res.status(404).json({ error: 'Module not found' });
        return;
      }

      const moduleRow = moduleResult.rows[0];

      // Update file content if provided
      if (typeof description_markdown === 'string') {
        const dataDir = path.join(__dirname, '../../src/data');

        // Use provided file path or existing one
        const targetRelative = description_file_path || moduleRow.description_file_path;
        const normalized = path.normalize(targetRelative);
        const filePath = path.join(dataDir, normalized);

        // Prevent path traversal outside dataDir
        if (!filePath.startsWith(path.normalize(dataDir))) {
          res.status(400).json({ error: 'Invalid file path' });
          return;
        }

        // Ensure directory exists
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(filePath, description_markdown, 'utf-8');

        // If description_file_path changed, update DB below
      }

      // Update metadata in DB (title and/or description_file_path)
      const updated = await pool.query(
        `UPDATE modules SET
           title = COALESCE($1, title),
           description_file_path = COALESCE($2, description_file_path),
           updated_at = CURRENT_TIMESTAMP
         WHERE id = $3
         RETURNING *`,
        [title || null, description_file_path || null, module_id]
      );

      const newModule = updated.rows[0];

      // Read back markdown if file exists
      let description_markdown_out = '';
      if (newModule.description_file_path) {
        const filePathOut = path.join(__dirname, '../../src/data', newModule.description_file_path);
        if (fs.existsSync(filePathOut)) {
          description_markdown_out = fs.readFileSync(filePathOut, 'utf-8');
        }
      }

      res.json({ module: { ...newModule, description_markdown: description_markdown_out } });
    } catch (error) {
      console.error('Update module error:', error);
      res.status(500).json({ error: 'Failed to update module' });
    }
  }

  // Admin-only: Create a new module for a project
  async createModule(req: Request, res: Response): Promise<void> {
    try {
      const { project_id } = req.params;
      const { title, description_markdown, description_file_path, display_order } = req.body;

      if (!title) {
        res.status(400).json({ error: 'Title is required' });
        return;
      }

      // Generate default file path if not provided
      let filePath = description_file_path;
      if (!filePath) {
        const projectResult = await pool.query('SELECT title FROM projects WHERE id = $1', [project_id]);
        if (projectResult.rows.length === 0) {
          res.status(404).json({ error: 'Project not found' });
          return;
        }
        const projectTitle = projectResult.rows[0].title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const moduleTitle = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        filePath = `subjects/${projectTitle}/${moduleTitle}.md`;
      }

      // Determine display_order if not provided
      let order = display_order;
      if (order === undefined || order === null) {
        const maxOrder = await pool.query(
          'SELECT COALESCE(MAX(display_order), 0) as max_order FROM modules WHERE project_id = $1',
          [project_id]
        );
        order = maxOrder.rows[0].max_order + 1;
      }

      // Create module in DB
      const result = await pool.query(
        `INSERT INTO modules (project_id, title, description_file_path, star_reward, display_order, created_at, updated_at)
         VALUES ($1, $2, $3, 1, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         RETURNING *`,
        [project_id, title, filePath, order]
      );

      const newModule = result.rows[0];

      // Write markdown file if content provided
      if (description_markdown) {
        const dataDir = path.join(__dirname, '../../src/data');
        const fullPath = path.join(dataDir, filePath);

        // Prevent path traversal
        if (!fullPath.startsWith(path.normalize(dataDir))) {
          res.status(400).json({ error: 'Invalid file path' });
          return;
        }

        const dir = path.dirname(fullPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(fullPath, description_markdown, 'utf-8');
      }

      res.status(201).json({ module: { ...newModule, description_markdown: description_markdown || '' } });
    } catch (error) {
      console.error('Create module error:', error);
      res.status(500).json({ error: 'Failed to create module' });
    }
  }

  // Admin-only: Delete a module
  async deleteModule(req: Request, res: Response): Promise<void> {
    try {
      const { module_id } = req.params;

      // Get module info before deletion
      const moduleResult = await pool.query('SELECT * FROM modules WHERE id = $1', [module_id]);
      if (moduleResult.rows.length === 0) {
        res.status(404).json({ error: 'Module not found' });
        return;
      }

      const module = moduleResult.rows[0];

      // Delete module (subscriptions will cascade delete)
      await pool.query('DELETE FROM modules WHERE id = $1', [module_id]);

      // Optionally delete the markdown file
      // (commented out to preserve files - uncomment if you want to delete files too)
      // const dataDir = path.join(__dirname, '../../src/data');
      // const filePath = path.join(dataDir, module.description_file_path);
      // if (fs.existsSync(filePath)) {
      //   fs.unlinkSync(filePath);
      // }

      res.json({ message: 'Module deleted successfully', module });
    } catch (error) {
      console.error('Delete module error:', error);
      res.status(500).json({ error: 'Failed to delete module' });
    }
  }
}

