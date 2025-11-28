-- Create database
-- CREATE DATABASE pool_platform;

-- Use the database
-- \c pool_platform;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    login42 VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    avatar_url TEXT,
    stars INTEGER DEFAULT 0,
    role VARCHAR(20) DEFAULT 'visitor' CHECK (role IN ('visitor', 'user', 'master', 'admin')),
    first_login_completed BOOLEAN DEFAULT FALSE,
    is_blocked BOOLEAN DEFAULT FALSE,
    blocked_until TIMESTAMP,
    blocked_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Whitelist table
CREATE TABLE IF NOT EXISTS whitelist (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    login42 VARCHAR(100) UNIQUE NOT NULL,
    added_by_admin UUID REFERENCES users(id) ON DELETE SET NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    subject_markdown TEXT,
    star_reward INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Modules table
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

-- Module Subscriptions table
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

-- Project Submissions table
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
CREATE INDEX idx_users_login42 ON users(login42);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_first_login ON users(first_login_completed);
CREATE INDEX idx_whitelist_login42 ON whitelist(login42);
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

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_modules_updated_at BEFORE UPDATE ON modules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
