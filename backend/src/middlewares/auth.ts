import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import pool from '../config/database';
import { JWTPayload } from '../types';

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export const authenticateToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
    
    // Check if user is blocked
    const result = await pool.query(
      'SELECT is_blocked, blocked_until, blocked_reason FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    const user = result.rows[0];

    // Check if user is currently blocked
    if (user.is_blocked && user.blocked_until) {
      const now = new Date();
      const blockedUntil = new Date(user.blocked_until);

      if (now < blockedUntil) {
        // User is still blocked
        res.status(403).json({ 
          error: 'Account blocked',
          blocked: true,
          blocked_until: user.blocked_until,
          blocked_reason: user.blocked_reason
        });
        return;
      } else {
        // Block period has expired, unblock the user
        await pool.query(
          'UPDATE users SET is_blocked = FALSE, blocked_until = NULL, blocked_reason = NULL WHERE id = $1',
          [decoded.userId]
        );
      }
    }

    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
};

export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    next();
  };
};

export const requireMaster = requireRole(['master', 'admin']);
export const requireAdmin = requireRole(['admin']);
export const requireNonVisitor = requireRole(['user', 'master', 'admin']);
