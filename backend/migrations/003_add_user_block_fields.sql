-- Migration: Add user block management fields
-- Date: 2025-11-26
-- Description: Adds is_blocked, blocked_until, and blocked_reason fields to users table

-- Add block status fields to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS blocked_until TIMESTAMP,
ADD COLUMN IF NOT EXISTS blocked_reason TEXT;

-- Create index for efficient querying of blocked users
CREATE INDEX IF NOT EXISTS idx_users_blocked ON users(is_blocked) WHERE is_blocked = TRUE;
CREATE INDEX IF NOT EXISTS idx_users_blocked_until ON users(blocked_until) WHERE blocked_until IS NOT NULL;

-- Update existing users to have explicit is_blocked = FALSE
UPDATE users SET is_blocked = FALSE WHERE is_blocked IS NULL;

COMMENT ON COLUMN users.is_blocked IS 'Whether the user account is currently blocked';
COMMENT ON COLUMN users.blocked_until IS 'Timestamp when the block expires (NULL for permanent blocks)';
COMMENT ON COLUMN users.blocked_reason IS 'Reason provided by admin for blocking the user';
