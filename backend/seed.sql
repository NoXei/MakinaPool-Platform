-- Seed data for production
-- Insert only admin user

INSERT INTO users (id, login42, display_name, email, avatar_url, role, stars) 
VALUES ('a21ef9b8-8237-4f56-9669-a26681d2390a', 'local:admin', 'Admin User', '$2b$10$NZy4DSMZyjl6vv6QndtbUOBYZS0onJ2qqb3I/al0xMC9n2lDYxrjC', NULL, 'admin', 0)
ON CONFLICT (login42) DO UPDATE SET email = '$2b$10$NZy4DSMZyjl6vv6QndtbUOBYZS0onJ2qqb3I/al0xMC9n2lDYxrjC';

-- Example whitelist entry (replace with actual 42 logins)
INSERT INTO whitelist (login42) VALUES ('your_42_login')
ON CONFLICT (login42) DO NOTHING;

-- NOTE: Projects and modules are loaded from backend/src/data/projects.json
-- See PROJECTS_PERSISTENCE.md for details
-- The projects.loader.ts and modules.loader.ts services automatically load them on backend startup
