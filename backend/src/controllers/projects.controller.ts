import { Request, Response } from 'express';
import pool from '../config/database';

export class ProjectsController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      
      const query = `
        SELECT 
          p.*,
          COALESCE(
            (SELECT ms.status 
             FROM module_subscriptions ms
             JOIN modules m ON ms.module_id = m.id
             WHERE m.project_id = p.id 
             AND ms.user_id = $1
             ORDER BY ms.subscribed_at DESC
             LIMIT 1
            ), 
            'not_submitted'
          ) as user_status,
          (SELECT COUNT(*) 
           FROM modules m
           JOIN module_subscriptions ms ON ms.module_id = m.id
           WHERE m.project_id = p.id 
           AND ms.user_id = $1 
           AND ms.status = 'validated'
          ) as stars_earned,
          (SELECT COUNT(*) FROM modules m WHERE m.project_id = p.id) as total_modules,
          (SELECT COUNT(*) 
           FROM modules m
           JOIN module_subscriptions ms ON ms.module_id = m.id
           WHERE m.project_id = p.id 
           AND ms.status IN ('subscribed', 'submitted', 'not_submitted', 'validated')
          ) as occupied_modules
        FROM projects p
        ORDER BY p.created_at DESC
      `;
      
      const result = await pool.query(query, [userId || null]);
      res.json({ projects: result.rows });
    } catch (error) {
      console.error('Get projects error:', error);
      res.status(500).json({ error: 'Failed to fetch projects' });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const query = `
        SELECT 
          p.*,
          COALESCE(
            (SELECT ms.status 
             FROM module_subscriptions ms
             JOIN modules m ON ms.module_id = m.id
             WHERE m.project_id = p.id 
             AND ms.user_id = $1
             ORDER BY ms.subscribed_at DESC
             LIMIT 1
            ), 
            'not_submitted'
          ) as user_status,
          (SELECT COUNT(*) 
           FROM modules m
           JOIN module_subscriptions ms ON ms.module_id = m.id
           WHERE m.project_id = p.id 
           AND ms.user_id = $1 
           AND ms.status = 'validated'
          ) as stars_earned,
          (SELECT COUNT(*) FROM modules m WHERE m.project_id = p.id) as total_modules,
          (SELECT COUNT(*) 
           FROM modules m
           JOIN module_subscriptions ms ON ms.module_id = m.id
           WHERE m.project_id = p.id 
           AND ms.status IN ('subscribed', 'submitted', 'not_submitted', 'validated')
          ) as occupied_modules,
          u.display_name as creator_name
        FROM projects p
        LEFT JOIN users u ON p.created_by = u.id
        WHERE p.id = $2
      `;

      const result = await pool.query(query, [userId || null, id]);

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }

      res.json({ project: result.rows[0] });
    } catch (error) {
      console.error('Get project error:', error);
      res.status(500).json({ error: 'Failed to fetch project' });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const { title, description, subject_markdown, star_reward } = req.body;
      const createdBy = req.user?.userId;

      if (!title) {
        res.status(400).json({ error: 'Title is required' });
        return;
      }

      const result = await pool.query(
        `INSERT INTO projects (title, description, subject_markdown, star_reward, created_by)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [title, description, subject_markdown, star_reward || 0, createdBy]
      );

      res.status(201).json({ project: result.rows[0] });
    } catch (error) {
      console.error('Create project error:', error);
      res.status(500).json({ error: 'Failed to create project' });
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { title, description, subject_markdown, star_reward } = req.body;

      const result = await pool.query(
        `UPDATE projects 
         SET title = COALESCE($1, title),
             description = COALESCE($2, description),
             subject_markdown = COALESCE($3, subject_markdown),
             star_reward = COALESCE($4, star_reward),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $5
         RETURNING *`,
        [title, description, subject_markdown, star_reward, id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }

      res.json({ project: result.rows[0] });
    } catch (error) {
      console.error('Update project error:', error);
      res.status(500).json({ error: 'Failed to update project' });
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const result = await pool.query('DELETE FROM projects WHERE id = $1 RETURNING id', [id]);

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }

      res.json({ message: 'Project deleted successfully' });
    } catch (error) {
      console.error('Delete project error:', error);
      res.status(500).json({ error: 'Failed to delete project' });
    }
  }
}

export default new ProjectsController();
