-- Seed data for testing
-- Insert default local login users for development

-- Admin user (local:admin / admin123)
INSERT INTO users (login42, display_name, email, avatar_url, role) 
VALUES ('local:admin', 'Admin', '$2a$10$sskoGOSgcPFFze2K424EvenQgK0w9vcjV4UAzQDbtpEka277lUneq', NULL, 'admin')
ON CONFLICT (login42) DO NOTHING;

-- Master user (local:master / admin123)
INSERT INTO users (login42, display_name, email, avatar_url, role)
VALUES ('local:master', 'Master', '$2a$10$sskoGOSgcPFFze2K424EvenQgK0w9vcjV4UAzQDbtpEka277lUneq', NULL, 'master')
ON CONFLICT (login42) DO NOTHING;

-- Example whitelist entry (replace with actual 42 logins)
INSERT INTO whitelist (login42) VALUES ('your_42_login')
ON CONFLICT (login42) DO NOTHING;

-- NOTE: Projects are now loaded from backend/src/data/projects.json
-- See PROJECTS_PERSISTENCE.md for details
-- The projects.loader.ts service automatically loads projects on backend startup
