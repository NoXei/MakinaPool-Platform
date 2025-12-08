import { Request, Response } from 'express';
import pool from '../config/database';

export class AdminController {
  async getWhitelist(req: Request, res: Response): Promise<void> {
    try {
      const result = await pool.query(
        `SELECT w.*, u.display_name as added_by_name
         FROM whitelist w
         LEFT JOIN users u ON w.added_by_admin = u.id
         ORDER BY w.added_at DESC`
      );

      res.json({ whitelist: result.rows });
    } catch (error) {
      console.error('Get whitelist error:', error);
      res.status(500).json({ error: 'Failed to fetch whitelist' });
    }
  }

  async addToWhitelist(req: Request, res: Response): Promise<void> {
    try {
      const { login42 } = req.body;
      const adminId = req.user?.userId;

      if (!login42) {
        res.status(400).json({ error: 'login42 is required' });
        return;
      }

      // Check if already in whitelist
      const existing = await pool.query('SELECT * FROM whitelist WHERE login42 = $1', [login42]);

      if (existing.rows.length > 0) {
        res.status(400).json({ error: 'User already in whitelist' });
        return;
      }

      const result = await pool.query(
        'INSERT INTO whitelist (login42, added_by_admin) VALUES ($1, $2) RETURNING *',
        [login42, adminId]
      );

      res.status(201).json({ whitelist: result.rows[0] });
    } catch (error) {
      console.error('Add to whitelist error:', error);
      res.status(500).json({ error: 'Failed to add to whitelist' });
    }
  }

  async addManyToWhitelist(req: Request, res: Response): Promise<void> {
    try {
      const { login42s } = req.body;
      const adminId = req.user?.userId;

      if (!Array.isArray(login42s) || login42s.length === 0) {
        res.status(400).json({ error: 'login42s array is required' });
        return;
      }

      const client = await pool.connect();
      const added: string[] = [];
      const skipped: string[] = [];

      try {
        await client.query('BEGIN');

        for (const login42 of login42s) {
          const existing = await client.query('SELECT * FROM whitelist WHERE login42 = $1', [login42]);

          if (existing.rows.length > 0) {
            skipped.push(login42);
          } else {
            await client.query(
              'INSERT INTO whitelist (login42, added_by_admin) VALUES ($1, $2)',
              [login42, adminId]
            );
            added.push(login42);
          }
        }

        await client.query('COMMIT');
        res.json({ added, skipped });
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('Add many to whitelist error:', error);
      res.status(500).json({ error: 'Failed to add users to whitelist' });
    }
  }

  async removeFromWhitelist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const result = await pool.query('DELETE FROM whitelist WHERE id = $1 RETURNING *', [id]);

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Whitelist entry not found' });
        return;
      }

      res.json({ message: 'Removed from whitelist' });
    } catch (error) {
      console.error('Remove from whitelist error:', error);
      res.status(500).json({ error: 'Failed to remove from whitelist' });
    }
  }

  async getStats(req: Request, res: Response): Promise<void> {
    try {
      const totalUsers = await pool.query("SELECT COUNT(*) as count FROM users WHERE role != 'admin'");
      const totalProjects = await pool.query('SELECT COUNT(*) as count FROM projects');
      const totalSubmissions = await pool.query('SELECT COUNT(*) as count FROM project_submissions');
      const currentlySubscribed = await pool.query('SELECT COUNT(*) as count FROM module_subscriptions');
      const pendingSubmissions = await pool.query(
        "SELECT COUNT(*) as count FROM project_submissions WHERE status = 'pending_validation'"
      );
      const validatedSubmissions = await pool.query(
        "SELECT COUNT(*) as count FROM project_submissions WHERE status = 'validated'"
      );

      // Recent submissions (last 7 days)
      const recentSubmissions = await pool.query(
        `SELECT COUNT(*) as count FROM project_submissions 
         WHERE submitted_at >= NOW() - INTERVAL '7 days'`
      );

      // Top users
      const topUsers = await pool.query(
        `SELECT id, login42, display_name, avatar_url, stars
         FROM users
         ORDER BY stars DESC
         LIMIT 5`
      );

      res.json({
        stats: {
          totalUsers: parseInt(totalUsers.rows[0].count),
          totalProjects: parseInt(totalProjects.rows[0].count),
          totalSubmissions: parseInt(totalSubmissions.rows[0].count),
          currentlySubscribed: parseInt(currentlySubscribed.rows[0].count),
          pendingSubmissions: parseInt(pendingSubmissions.rows[0].count),
          validatedSubmissions: parseInt(validatedSubmissions.rows[0].count),
          recentSubmissions: parseInt(recentSubmissions.rows[0].count),
        },
        topUsers: topUsers.rows,
      });
    } catch (error) {
      console.error('Get stats error:', error);
      res.status(500).json({ error: 'Failed to fetch statistics' });
    }
  }
}

export default new AdminController();
