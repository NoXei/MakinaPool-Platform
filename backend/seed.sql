-- Seed data for production
-- Insert only admin user

-- Admin user (local:admin / admin123)
-- Password hash for 'admin123': $2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS
INSERT INTO users (id, login42, display_name, email, avatar_url, role, stars) 
VALUES ('00000000-0000-0000-0000-000000000001', 'local:admin', 'Admin User', '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS', NULL, 'admin', 0)
ON CONFLICT (login42) DO UPDATE SET id = '00000000-0000-0000-0000-000000000001', email = '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS';

-- Example whitelist entry (replace with actual 42 logins)
INSERT INTO whitelist (login42) VALUES ('your_42_login')
ON CONFLICT (login42) DO NOTHING;

-- NOTE: Projects and modules are loaded from backend/src/data/projects.json
-- See PROJECTS_PERSISTENCE.md for details
-- The projects.loader.ts and modules.loader.ts services automatically load them on backend startup
