import { Request, Response } from 'express';
import pool from '../config/database';

export class UsersController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const result = await pool.query(
        `SELECT id, login42, display_name, email, avatar_url, stars, role, created_at, 
                is_blocked, blocked_until, blocked_reason, first_login_completed
         FROM users
         ORDER BY stars DESC, display_name ASC`
      );

      res.json({ users: result.rows });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  }

  async getBlockedUsers(req: Request, res: Response): Promise<void> {
    try {
      const result = await pool.query(
        `SELECT id, login42, display_name, email, avatar_url, stars, role, created_at, 
                is_blocked, blocked_until, blocked_reason, first_login_completed
         FROM users
         WHERE is_blocked = TRUE AND blocked_until > NOW()
         ORDER BY blocked_until DESC`
      );

      res.json({ users: result.rows });
    } catch (error) {
      console.error('Get blocked users error:', error);
      res.status(500).json({ error: 'Failed to fetch blocked users' });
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
        'SELECT id, login42, display_name, email, avatar_url, stars, role, created_at, first_login_completed FROM users WHERE id = $1',
        [id]
      );

      if (userResult.rows.length === 0) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      // Get user's module subscriptions
      const subscriptionsResult = await pool.query(
        `SELECT ms.id, ms.module_id, ms.status, ms.subscribed_at, ms.submitted_at, ms.validated_at,
                m.title as module_title, m.star_reward,
                p.id as project_id, p.title as project_title
         FROM module_subscriptions ms
         JOIN modules m ON ms.module_id = m.id
         JOIN projects p ON m.project_id = p.id
         WHERE ms.user_id = $1
         ORDER BY ms.subscribed_at DESC`,
        [id]
      );

      res.json({
        user: userResult.rows[0],
        subscriptions: subscriptionsResult.rows,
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
      const adminId = req.user?.userId;

      if (!['user', 'master', 'admin'].includes(role)) {
        res.status(400).json({ error: 'Invalid role' });
        return;
      }

      // Prevent admin from changing their own role
      if (id === adminId) {
        res.status(403).json({ error: 'Cannot change your own role' });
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

  async blockUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { duration_hours, reason } = req.body;

      if (!duration_hours || typeof duration_hours !== 'number') {
        res.status(400).json({ error: 'Duration in hours is required' });
        return;
      }

      // Calculate blocked_until timestamp
      const blockedUntil = new Date();
      blockedUntil.setHours(blockedUntil.getHours() + duration_hours);

      const result = await pool.query(
        `UPDATE users 
         SET is_blocked = TRUE, 
             blocked_until = $1, 
             blocked_reason = $2,
             updated_at = CURRENT_TIMESTAMP 
         WHERE id = $3 
         RETURNING id, login42, display_name, is_blocked, blocked_until, blocked_reason`,
        [blockedUntil, reason || 'No reason provided', id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({ user: result.rows[0], message: `User blocked for ${duration_hours} hour(s)` });
    } catch (error) {
      console.error('Block user error:', error);
      res.status(500).json({ error: 'Failed to block user' });
    }
  }

  async unblockUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `UPDATE users 
         SET is_blocked = FALSE, 
             blocked_until = NULL, 
             blocked_reason = NULL,
             updated_at = CURRENT_TIMESTAMP 
         WHERE id = $1 
         RETURNING id, login42, display_name, is_blocked`,
        [id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({ user: result.rows[0], message: 'User unblocked successfully' });
    } catch (error) {
      console.error('Unblock user error:', error);
      res.status(500).json({ error: 'Failed to unblock user' });
    }
  }
}

export default new UsersController();
