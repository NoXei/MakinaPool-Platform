-- Migration: Add visitor role
-- This migration adds the 'visitor' role to the users table

-- Drop the existing constraint
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;

-- Add the new constraint with visitor role
ALTER TABLE users ADD CONSTRAINT users_role_check 
  CHECK (role IN ('visitor', 'user', 'master', 'admin'));

-- Add index for visitor role queries
CREATE INDEX IF NOT EXISTS idx_users_role_visitor ON users(role) WHERE role = 'visitor';

-- Note: Visitors can only view projects, modules, and who's working on what.
-- They cannot subscribe, unsubscribe, or submit modules.
