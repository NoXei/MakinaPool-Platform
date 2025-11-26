-- Seed data for testing team-based module subscriptions
-- Insert default local login users for development

-- Admin user (local:admin / admin123)
-- Password hash for 'admin123': $2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS
INSERT INTO users (id, login42, display_name, email, avatar_url, role, stars) 
VALUES ('00000000-0000-0000-0000-000000000001', 'local:admin', 'Admin User', '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS', NULL, 'admin', 0)
ON CONFLICT (login42) DO UPDATE SET id = '00000000-0000-0000-0000-000000000001', email = '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS';

-- Master user (local:master / admin123)
INSERT INTO users (id, login42, display_name, email, avatar_url, role, stars)
VALUES ('00000000-0000-0000-0000-000000000002', 'local:master', 'Master Evaluator', '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS', NULL, 'master', 0)
ON CONFLICT (login42) DO UPDATE SET id = '00000000-0000-0000-0000-000000000002', email = '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS';

-- Test team of 6 users (local:user1 / admin123, ... local:user6 / admin123)
INSERT INTO users (id, login42, display_name, email, avatar_url, role, stars) VALUES
('00000000-0000-0000-0000-000000000011', 'local:user1', 'Alice Johnson', '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS', NULL, 'user', 2),
('00000000-0000-0000-0000-000000000012', 'local:user2', 'Bob Smith', '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS', NULL, 'user', 3),
('00000000-0000-0000-0000-000000000013', 'local:user3', 'Charlie Brown', '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS', NULL, 'user', 1),
('00000000-0000-0000-0000-000000000014', 'local:user4', 'Diana Prince', '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS', NULL, 'user', 0),
('00000000-0000-0000-0000-000000000015', 'local:user5', 'Ethan Hunt', '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS', NULL, 'user', 4),
('00000000-0000-0000-0000-000000000016', 'local:user6', 'Fiona Gallagher', '$2b$10$djV0H8.rog50.nxX7WUB3uSDcqd8E0OGSjRS2NX51nPqx25/2WoFS', NULL, 'user', 0)
ON CONFLICT (login42) DO UPDATE SET 
  id = EXCLUDED.id,
  display_name = EXCLUDED.display_name,
  email = EXCLUDED.email,
  stars = EXCLUDED.stars;

-- Example whitelist entry (replace with actual 42 logins)
INSERT INTO whitelist (login42) VALUES ('your_42_login')
ON CONFLICT (login42) DO NOTHING;

-- NOTE: Projects and modules are loaded from backend/src/data/projects.json
-- See PROJECTS_PERSISTENCE.md for details
-- The projects.loader.ts and modules.loader.ts services automatically load them on backend startup

-- Test scenario 1: Smart Light Control - Complete project ready for validation
-- User1-User6 all subscribed to modules, all submitted
DO $$
DECLARE
  selected_project_id UUID;
  module_ids UUID[];
BEGIN
  -- Get Smart Light System project ID by title
  SELECT id INTO selected_project_id FROM projects WHERE title = 'Smart Light System' LIMIT 1;
  
  IF selected_project_id IS NOT NULL THEN
    -- Get all module IDs for this project
    SELECT array_agg(id ORDER BY display_order) INTO module_ids 
    FROM modules WHERE modules.project_id = selected_project_id;
    
    IF array_length(module_ids, 1) = 6 THEN
      -- Subscribe all 6 users to one module each and submit them
      INSERT INTO module_subscriptions (module_id, user_id, status, subscribed_at, submitted_at) VALUES
      (module_ids[1], '00000000-0000-0000-0000-000000000011', 'submitted', NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 hour'),
      (module_ids[2], '00000000-0000-0000-0000-000000000012', 'submitted', NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 hour'),
      (module_ids[3], '00000000-0000-0000-0000-000000000013', 'submitted', NOW() - INTERVAL '2 days', NOW() - INTERVAL '50 minutes'),
      (module_ids[4], '00000000-0000-0000-0000-000000000014', 'submitted', NOW() - INTERVAL '2 days', NOW() - INTERVAL '45 minutes'),
      (module_ids[5], '00000000-0000-0000-0000-000000000015', 'submitted', NOW() - INTERVAL '2 days', NOW() - INTERVAL '30 minutes'),
      (module_ids[6], '00000000-0000-0000-0000-000000000016', 'submitted', NOW() - INTERVAL '2 days', NOW() - INTERVAL '20 minutes')
      ON CONFLICT (module_id, user_id) DO UPDATE SET
        status = EXCLUDED.status,
        submitted_at = EXCLUDED.submitted_at;
      
      -- Create project submission
      INSERT INTO project_submissions (project_id, status, submitted_at)
      VALUES (selected_project_id, 'pending_validation', NOW() - INTERVAL '20 minutes')
      ON CONFLICT (project_id) DO UPDATE SET
        status = 'pending_validation',
        submitted_at = NOW() - INTERVAL '20 minutes';
    END IF;
  END IF;
END $$;

-- Test scenario 2: AI Security Sentry - Partially complete (4/6 modules claimed, 2/6 submitted)
DO $$
DECLARE
  selected_project_id UUID;
  module_ids UUID[];
BEGIN
  SELECT id INTO selected_project_id FROM projects WHERE title = 'AI Security Sentry' LIMIT 1;
  
  IF selected_project_id IS NOT NULL THEN
    SELECT array_agg(m.id ORDER BY m.display_order) INTO module_ids 
    FROM modules m WHERE m.project_id = selected_project_id;
    
    IF array_length(module_ids, 1) = 6 THEN
      -- Only 4 users subscribed, 2 submitted
      INSERT INTO module_subscriptions (module_id, user_id, status, subscribed_at, submitted_at) VALUES
      (module_ids[1], '00000000-0000-0000-0000-000000000012', 'submitted', NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 day'),
      (module_ids[2], '00000000-0000-0000-0000-000000000013', 'submitted', NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 day'),
      (module_ids[3], '00000000-0000-0000-0000-000000000014', 'subscribed', NOW() - INTERVAL '2 days', NULL),
      (module_ids[4], '00000000-0000-0000-0000-000000000015', 'subscribed', NOW() - INTERVAL '1 day', NULL)
      ON CONFLICT (module_id, user_id) DO UPDATE SET
        status = EXCLUDED.status,
        submitted_at = EXCLUDED.submitted_at;
      -- Modules 5 and 6 remain unclaimed
    END IF;
  END IF;
END $$;

-- Test scenario 3: Environment Monitoring - One user with rejected module (can retry after 2 days)
DO $$
DECLARE
  selected_project_id UUID;
  module_ids UUID[];
BEGIN
  SELECT id INTO selected_project_id FROM projects WHERE title = 'Environment Monitoring Station' LIMIT 1;
  
  IF selected_project_id IS NOT NULL THEN
    SELECT array_agg(m.id ORDER BY m.display_order) INTO module_ids 
    FROM modules m WHERE m.project_id = selected_project_id;
    
    IF array_length(module_ids, 1) = 6 THEN
      INSERT INTO module_subscriptions (module_id, user_id, status, subscribed_at, submitted_at, validated_at, validation_feedback) VALUES
      (module_ids[1], '00000000-0000-0000-0000-000000000011', 'rejected', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days', NOW() - INTERVAL '2 days 1 hour', 'Code does not compile. Please check sensor initialization.'),
      (module_ids[2], '00000000-0000-0000-0000-000000000016', 'subscribed', NOW() - INTERVAL '1 day', NULL, NULL, NULL)
      ON CONFLICT (module_id, user_id) DO UPDATE SET
        status = EXCLUDED.status,
        submitted_at = EXCLUDED.submitted_at,
        
        validated_at = EXCLUDED.validated_at,
        validation_feedback = EXCLUDED.validation_feedback;
    END IF;
  END IF;
END $$;

-- Test scenario 4: Smart Rover - Fully complete and validated
DO $$
DECLARE
  selected_project_id UUID;
  module_ids UUID[];
BEGIN
  SELECT id INTO selected_project_id FROM projects WHERE title = 'Smart Rover Assistant' LIMIT 1;
  
  IF selected_project_id IS NOT NULL THEN
    SELECT array_agg(m.id ORDER BY m.display_order) INTO module_ids 
    FROM modules m WHERE m.project_id = selected_project_id;
    
    IF array_length(module_ids, 1) = 6 THEN
      -- All 6 modules validated
      INSERT INTO module_subscriptions (module_id, user_id, status, subscribed_at, submitted_at, validated_at, validation_feedback) VALUES
      (module_ids[1], '00000000-0000-0000-0000-000000000012', 'validated', NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days', 'Excellent motor control implementation!'),
      (module_ids[2], '00000000-0000-0000-0000-000000000013', 'validated', NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days', 'Great sensor integration'),
      (module_ids[3], '00000000-0000-0000-0000-000000000014', 'validated', NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days', 'Well-structured code'),
      (module_ids[4], '00000000-0000-0000-0000-000000000015', 'validated', NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days', 'Good work'),
      (module_ids[5], '00000000-0000-0000-0000-000000000016', 'validated', NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days', 'Nice 3D model'),
      (module_ids[6], '00000000-0000-0000-0000-000000000011', 'validated', NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days', 'Professional documentation')
      ON CONFLICT (module_id, user_id) DO UPDATE SET
        status = EXCLUDED.status,
        submitted_at = EXCLUDED.submitted_at,
        
        validated_at = EXCLUDED.validated_at,
        validation_feedback = EXCLUDED.validation_feedback;
      
      -- Create completed project submission
      INSERT INTO project_submissions (project_id, status, submitted_at, validated_by, validated_at)
      VALUES (selected_project_id, 'completed', NOW() - INTERVAL '5 days', '00000000-0000-0000-0000-000000000002', NOW() - INTERVAL '3 days')
      ON CONFLICT (project_id) DO UPDATE SET
        status = 'completed',
        validated_by = '00000000-0000-0000-0000-000000000002',
        validated_at = NOW() - INTERVAL '3 days';
    END IF;
  END IF;
END $$;
