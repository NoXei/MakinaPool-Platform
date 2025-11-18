import { Request, Response } from 'express';
import pool from '../config/database';

export class ProjectsController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      
      const query = `
        SELECT 
          p.*,
          CASE 
            WHEN s.status IS NULL THEN 'not_submitted'
            ELSE s.status
          END as user_status,
          s.stars_earned,
          s.submission_date,
          s.validation_date
        FROM projects p
        LEFT JOIN submissions s ON p.id = s.project_id AND s.user_id = $1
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
          CASE 
            WHEN s.status IS NULL THEN 'not_submitted'
            ELSE s.status
          END as user_status,
          s.stars_earned,
          s.submission_date,
          s.validation_date,
          s.feedback,
          u.display_name as creator_name
        FROM projects p
        LEFT JOIN submissions s ON p.id = s.project_id AND s.user_id = $1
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
