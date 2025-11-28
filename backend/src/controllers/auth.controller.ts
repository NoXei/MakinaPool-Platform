import { Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import oauthService from '../services/oauth.service';
import pool from '../config/database';
import { User, JWTPayload } from '../types';

const stateStore = new Map<string, number>();

export class AuthController {
  async loginLocal(req: Request, res: Response): Promise<void> {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        res.status(400).json({ error: 'Username and password are required' });
        return;
      }

      // Find user by login42 for local accounts (format: local:username)
      const login42 = username.startsWith('local:') ? username : `local:${username}`;
      const result = await pool.query(
        'SELECT * FROM users WHERE login42 = $1',
        [login42]
      );

      if (result.rows.length === 0) {
        res.status(401).json({ error: 'Invalid username or password' });
        return;
      }

      const user = result.rows[0];

      // Check if user is blocked
      if (user.is_blocked && user.blocked_until) {
        const now = new Date();
        const blockedUntil = new Date(user.blocked_until);

        if (now < blockedUntil) {
          res.status(403).json({ 
            error: 'Account blocked',
            blocked: true,
            blocked_until: user.blocked_until,
            blocked_reason: user.blocked_reason
          });
          return;
        } else {
          // Block period expired, unblock the user
          await pool.query(
            'UPDATE users SET is_blocked = FALSE, blocked_until = NULL, blocked_reason = NULL WHERE id = $1',
            [user.id]
          );
        }
      }

      // Verify password (stored in email field for local accounts)
      const passwordMatch = await bcrypt.compare(password, user.email);
      
      if (!passwordMatch) {
        res.status(401).json({ error: 'Invalid username or password' });
        return;
      }

      // Generate JWT token
      const payload: JWTPayload = {
        userId: user.id,
        login42: user.login42,
        role: user.role,
      };

      const token = jwt.sign(
        payload,
        process.env.JWT_SECRET as string,
        { expiresIn: '7d' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          login42: user.login42,
          display_name: user.display_name,
          email: null, // Don't expose hashed password
          avatar_url: user.avatar_url,
          stars: user.stars,
          role: user.role,
          first_login_completed: user.first_login_completed || false,
        },
      });
    } catch (error) {
      console.error('Local login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      // Check if OAuth is configured
      const clientId = process.env.CLIENT_ID || process.env.OAUTH_CLIENT_ID;
      const clientSecret = process.env.CLIENT_SECRET || process.env.OAUTH_CLIENT_SECRET;
      
      if (!clientId || clientId === 'your_42_oauth_client_id' || 
          !clientSecret || clientSecret === 'your_42_oauth_client_secret') {
        res.status(503).json({ 
          error: '42 OAuth is not configured',
          message: 'Please configure CLIENT_ID and CLIENT_SECRET in backend/.env file. See LOGIN_CREDENTIALS.md for details.'
        });
        return;
      }

      const state = crypto.randomBytes(32).toString('hex');
      stateStore.set(state, Date.now());

      // Clean old states (older than 10 minutes)
      const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
      for (const [key, timestamp] of stateStore.entries()) {
        if (timestamp < tenMinutesAgo) {
          stateStore.delete(key);
        }
      }

      const authUrl = oauthService.getAuthorizationUrl(state);
      res.json({ authUrl, state });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Failed to initiate login' });
    }
  }

  async callback(req: Request, res: Response): Promise<void> {
    try {
      const { code, state } = req.query;

      if (!code || !state) {
        res.status(400).json({ error: 'Missing code or state parameter' });
        return;
      }

      // Verify state
      if (!stateStore.has(state as string)) {
        res.status(400).json({ error: 'Invalid state parameter' });
        return;
      }
      stateStore.delete(state as string);

      // Exchange code for access token
      const accessToken = await oauthService.getAccessToken(code as string);

      // Get user info from 42 API
      const oauth42User = await oauthService.getUserInfo(accessToken);

      // TEMPORARY: Whitelist check disabled for testing
      // const whitelistResult = await pool.query(
      //   'SELECT * FROM whitelist WHERE login42 = $1',
      //   [oauth42User.login]
      // );

      // if (whitelistResult.rows.length === 0) {
      //   res.status(403).json({ error: 'User not in whitelist' });
      //   return;
      // }

      // Check if user exists, if not create
      let userResult = await pool.query(
        'SELECT * FROM users WHERE login42 = $1',
        [oauth42User.login]
      );

      let user: User;

      if (userResult.rows.length === 0) {
        // Create new user
        const insertResult = await pool.query(
          `INSERT INTO users (login42, display_name, email, avatar_url, role)
           VALUES ($1, $2, $3, $4, 'visitor')
           RETURNING *`,
          [
            oauth42User.login,
            oauth42User.displayname || oauth42User.usual_full_name,
            oauth42User.email,
            oauth42User.image?.link || oauth42User.image?.versions?.large,
          ]
        );
        user = insertResult.rows[0];
      } else {
        // Update existing user info
        const updateResult = await pool.query(
          `UPDATE users 
           SET display_name = $1, email = $2, avatar_url = $3, updated_at = CURRENT_TIMESTAMP
           WHERE login42 = $4
           RETURNING *`,
          [
            oauth42User.displayname || oauth42User.usual_full_name,
            oauth42User.email,
            oauth42User.image?.link || oauth42User.image?.versions?.large,
            oauth42User.login,
          ]
        );
        user = updateResult.rows[0];
      }

      // Check if user is blocked
      if (user.is_blocked && user.blocked_until) {
        const now = new Date();
        const blockedUntil = new Date(user.blocked_until);

        if (now < blockedUntil) {
          // User is blocked - redirect to frontend with block info
          const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
          const params = new URLSearchParams({
            blocked: 'true',
            blocked_until: typeof user.blocked_until === 'string' ? user.blocked_until : user.blocked_until.toISOString(),
            blocked_reason: user.blocked_reason || 'No reason provided'
          });
          res.redirect(`${frontendUrl}/?${params.toString()}`);
          return;
        } else {
          // Block period expired, unblock the user
          await pool.query(
            'UPDATE users SET is_blocked = FALSE, blocked_until = NULL, blocked_reason = NULL WHERE id = $1',
            [user.id]
          );
        }
      }

      // Generate JWT token
      const payload: JWTPayload = {
        userId: user.id,
        login42: user.login42,
        role: user.role,
      };

      const token = jwt.sign(
        payload, 
        process.env.JWT_SECRET as string,
        {
          expiresIn: '7d',
        }
      );

      // Redirect to frontend with token
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
    } catch (error) {
      console.error('Callback error:', error);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
      res.redirect(`${frontendUrl}/?error=${encodeURIComponent(errorMessage)}`);
    }
  }

  async me(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const result = await pool.query(
        'SELECT id, login42, display_name, email, avatar_url, stars, role, first_login_completed, created_at FROM users WHERE id = $1',
        [req.user.userId]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({ user: result.rows[0] });
    } catch (error) {
      console.error('Me error:', error);
      res.status(500).json({ error: 'Failed to get user info' });
    }
  }

  async completeFirstLogin(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      await pool.query(
        'UPDATE users SET first_login_completed = TRUE WHERE id = $1',
        [req.user.userId]
      );

      res.json({ success: true });
    } catch (error) {
      console.error('Complete first login error:', error);
      res.status(500).json({ error: 'Failed to complete first login' });
    }
  }
}

export default new AuthController();
