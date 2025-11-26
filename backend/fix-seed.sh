#!/bin/bash

# Fix seed.sql file for proper database loading

# 1. Rename all project_id variables to selected_project_id to avoid ambiguity
sed -i 's/^  project_id UUID;$/  selected_project_id UUID;/g' seed.sql
sed -i 's/INTO project_id FROM/INTO selected_project_id FROM/g' seed.sql  
sed -i 's/IF project_id IS NOT NULL/IF selected_project_id IS NOT NULL/g' seed.sql
sed -i 's/\.project_id = project_id;$/.project_id = selected_project_id;/g' seed.sql

# 2. Fix project_submissions table - use correct column names
sed -i 's/created_at, validated_by, validated_at)/submitted_at, validated_by, validated_at)/g' seed.sql
sed -i 's/status, created_at)/status, submitted_at)/g' seed.sql
sed -i 's/created_at = /submitted_at = /g' seed.sql
sed -i 's/VALUES (project_id,/VALUES (selected_project_id,/g' seed.sql

# 3. Fix project status - use 'completed' instead of 'validated'  
sed -i "s/, 'validated', NOW()/, 'completed', NOW()/g" seed.sql
sed -i "s/status = 'validated',/status = 'completed',/g" seed.sql

# 4. Remove validated_by from module_subscriptions (doesn't exist in schema)
sed -i 's/submitted_at, validated_by, validated_at/submitted_at, validated_at/g' seed.sql
sed -i 's/validated_at, validation_feedback/validated_at, validation_feedback/g' seed.sql

# 5. Fix VALUES lists to match column counts
# For scenario 3 - add missing NULLs for validated_at and validation_feedback
sed -i "s/'subscribed', NOW() - INTERVAL '1 day', NULL)$/'subscribed', NOW() - INTERVAL '1 day', NULL, NULL, NULL)/g" seed.sql

# 6. Remove references to master validation in module_subscriptions INSERTs
# Look for pattern: ..., '00000000-0000-0000-0000-000000000002', NOW()...
# and remove the master ID keeping commas correct
sed -i "s/, '00000000-0000-0000-0000-000000000002', NOW()/, NOW()/g" seed.sql

# 7. Remove validated_by from ON CONFLICT DO UPDATE  
sed -i '/validated_by = EXCLUDED.validated_by,/d' seed.sql

echo "Seed file fixed!"
