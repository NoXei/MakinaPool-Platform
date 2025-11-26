-- ============================================================================
-- Migration: 001 - Team-Based Platform Redesign
-- Date: 2025-11-24
-- Description: Complete overhaul from individual submissions to team-based
--              collaborative projects with modular roles.
-- ============================================================================
-- BREAKING CHANGES:
-- - Drops submissions and feedback tables (all existing data will be lost)
-- - Replaces with modules, module_subscriptions, and project_submissions
-- - Changes project structure to team-based workflow
-- ============================================================================

-- Drop old tables
DROP TABLE IF EXISTS feedback CASCADE;
DROP TABLE IF EXISTS submissions CASCADE;

-- Create modules table
CREATE TABLE IF NOT EXISTS modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description_file_path TEXT NOT NULL,
    star_reward INTEGER DEFAULT 1,
    display_order INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(project_id, display_order)
);

-- Create module subscriptions table
CREATE TABLE IF NOT EXISTS module_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'subscribed' CHECK (status IN ('subscribed', 'submitted', 'not_submitted', 'validated', 'rejected')),
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP,
    validated_at TIMESTAMP,
    validation_feedback TEXT,
    UNIQUE(module_id, user_id)
);

-- Create project submissions table
CREATE TABLE IF NOT EXISTS project_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    status VARCHAR(30) DEFAULT 'pending_validation' CHECK (status IN ('pending_validation', 'validated', 'rejected')),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    validated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    validated_at TIMESTAMP,
    validation_feedback TEXT,
    UNIQUE(project_id)
);

-- Create indexes for performance
CREATE INDEX idx_modules_project_id ON modules(project_id);
CREATE INDEX idx_module_subscriptions_user_id ON module_subscriptions(user_id);
CREATE INDEX idx_module_subscriptions_module_id ON module_subscriptions(module_id);
CREATE INDEX idx_module_subscriptions_status ON module_subscriptions(status);
CREATE INDEX idx_project_submissions_status ON project_submissions(status);
CREATE INDEX idx_project_submissions_project_id ON project_submissions(project_id);

-- Create partial unique index to prevent multiple active subscriptions per user
CREATE UNIQUE INDEX idx_one_active_subscription_per_user ON module_subscriptions(user_id) 
WHERE status IN ('subscribed', 'submitted');

-- Create partial unique index to ensure each module can only be completed once EVER
-- Once validated, the module is permanently locked to that user
CREATE UNIQUE INDEX idx_one_user_per_module ON module_subscriptions(module_id)
WHERE status IN ('subscribed', 'submitted', 'validated');

-- Add trigger for updated_at on modules
CREATE TRIGGER update_modules_updated_at BEFORE UPDATE ON modules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ROLLBACK INSTRUCTIONS (Emergency use only)
-- ============================================================================
-- To rollback this migration:
-- 1. DROP TABLE project_submissions CASCADE;
-- 2. DROP TABLE module_subscriptions CASCADE;
-- 3. DROP TABLE modules CASCADE;
-- 4. Restore schema.sql to previous version
-- 5. Run previous schema to recreate submissions and feedback tables
-- NOTE: This will result in data loss. Only use in development.
-- ============================================================================
