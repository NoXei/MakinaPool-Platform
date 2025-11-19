import { Request, Response } from 'express';
import pool from '../config/database';

export class UsersController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const result = await pool.query(
        `SELECT id, login42, display_name, email, avatar_url, stars, role, created_at
         FROM users
         ORDER BY stars DESC, display_name ASC`
      );

      res.json({ users: result.rows });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  }

  async getLeaderboard(req: Request, res: Response): Promise<void> {
    try {
      const result = await pool.query(
        `SELECT id, login42, display_name, avatar_url, stars, role
         FROM users
         WHERE role = 'user' OR role = 'master'
         ORDER BY stars DESC
         LIMIT 100`
      );

      res.json({ leaderboard: result.rows });
    } catch (error) {
      console.error('Get leaderboard error:', error);
      res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const userResult = await pool.query(
        'SELECT id, login42, display_name, email, avatar_url, stars, role, created_at FROM users WHERE id = $1',
        [id]
      );

      if (userResult.rows.length === 0) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      // Get user's submissions
      const submissionsResult = await pool.query(
        `SELECT s.*, p.title as project_title
         FROM submissions s
         JOIN projects p ON s.project_id = p.id
         WHERE s.user_id = $1
         ORDER BY s.submission_date DESC`,
        [id]
      );

      res.json({
        user: userResult.rows[0],
        submissions: submissionsResult.rows,
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Failed to fetch user' });
    }
  }

  async updateRole(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!['user', 'master', 'admin'].includes(role)) {
        res.status(400).json({ error: 'Invalid role' });
        return;
      }

      const result = await pool.query(
        'UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [role, id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({ user: result.rows[0] });
    } catch (error) {
      console.error('Update role error:', error);
      res.status(500).json({ error: 'Failed to update user role' });
    }
  }

  async updateStars(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { stars } = req.body;

      if (typeof stars !== 'number') {
        res.status(400).json({ error: 'Stars must be a number' });
        return;
      }

      const result = await pool.query(
        'UPDATE users SET stars = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [stars, id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({ user: result.rows[0] });
    } catch (error) {
      console.error('Update stars error:', error);
      res.status(500).json({ error: 'Failed to update user stars' });
    }
  }
}

export default new UsersController();
