-- Add first_login_completed flag to track if user has seen the welcome card
ALTER TABLE users ADD COLUMN IF NOT EXISTS first_login_completed BOOLEAN DEFAULT FALSE;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_users_first_login ON users(first_login_completed);

-- Update existing users to have seen the welcome card (to avoid showing to all existing users)
-- Uncomment the line below if you want existing users to see the card too:
-- UPDATE users SET first_login_completed = FALSE WHERE first_login_completed IS NULL;

-- Or keep this to not show the card to existing users:
UPDATE users SET first_login_completed = TRUE WHERE first_login_completed IS NULL OR first_login_completed = FALSE;
