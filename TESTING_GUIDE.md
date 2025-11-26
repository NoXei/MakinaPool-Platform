# Team-Based System Quick Testing Guide

## Test Users (Password: admin123 for all)
- **Admin**: `local:admin`
- **Master**: `local:master`
- **Team Members**: `local:user1` through `local:user6`

## Test Scenarios in Seed Data

### 1. Smart Light Control - Ready for Validation ✅
**Status**: All 6 modules submitted, waiting for master validation
**Test**: Login as `local:master`, go to Masters Board, validate this project
**Expected**: See all 6 modules, validate each individually, award stars

### 2. AI Security Sentry - In Progress 🔄
**Status**: 4 modules claimed, 2 submitted, 2 modules available
**Test**: Login as `local:user1` or `local:user6`, subscribe to available modules
**Expected**: Can claim Module 5 or 6, cannot claim already-taken modules

### 3. Environment Monitoring - Retry Available 🔄
**Status**: User1 has rejected module (past 2-day timeout), User6 has active subscription
**Test**: Login as `local:user1`, go to Environment Monitoring project, retry submission
**Expected**: Can resubmit Module 1 (rejection was 2+ days ago)

### 4. Smart Rover - Fully Validated ✅
**Status**: All 6 modules validated, project complete
**Test**: Login as any user, view project
**Expected**: See all modules marked as validated with feedback and star awards

## API Testing with curl

### Get Project Modules
```bash
curl -X GET http://localhost:3001/api/projects/{project_id}/modules \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Subscribe to Module
```bash
curl -X POST http://localhost:3001/api/modules/{module_id}/subscribe \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Submit Module
```bash
curl -X POST http://localhost:3001/api/modules/{module_id}/submit \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Validate Project (Master only)
```bash
curl -X POST http://localhost:3001/api/submissions/projects/{project_id}/validate \
  -H "Authorization: Bearer MASTER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "validations": [
      {"module_id": "xxx", "user_id": "yyy", "passed": true, "feedback": "Great work!"},
      {"module_id": "xxx", "user_id": "yyy", "passed": false, "feedback": "Needs improvement"}
    ]
  }'
```

## Quick Test Flow

### As Regular User (local:user1)
1. Login at http://localhost:5173
2. Go to Home - see 8 projects
3. Click on "AI Security Sentry" project
4. See 6 modules, 4 already claimed, 2 available
5. Subscribe to Module 5 (3D Design)
6. Confirm subscription in dialog
7. See module card update with your avatar
8. Click "Submit Module" button
9. Confirm submission
10. See status change to "Submitted"

### As Master (local:master)
1. Login at http://localhost:5173
2. Click "Validations" button in header
3. See "Smart Light Control" project pending
4. Expand to see 6 modules with team members
5. Review each module (all should be checked as Pass by default)
6. Add optional feedback to each
7. Click "Submit Validation (6/6 passing)"
8. Confirm validation
9. See success message
10. Project disappears from pending list

### As Admin (local:admin)
1. Login at http://localhost:5173
2. Click "Admin" button in header
3. Go to Dashboard - see stats
4. Go to Manage Users - see all test users with star counts
5. Verify star counts match validated modules

## Database Verification

### Check Module Subscriptions
```sql
SELECT 
  p.title,
  m.title as module_title,
  u.display_name,
  ms.status,
  ms.submitted_at,
  ms.validation_feedback
FROM module_subscriptions ms
JOIN modules m ON ms.module_id = m.id
JOIN projects p ON m.project_id = p.id
JOIN users u ON ms.user_id = u.id
ORDER BY p.title, m.display_order;
```

### Check Project Submissions
```sql
SELECT 
  ps.*,
  p.title,
  p.category
FROM project_submissions ps
JOIN projects p ON ps.project_id = p.id
ORDER BY ps.created_at DESC;
```

### Check User Stars
```sql
SELECT 
  display_name,
  stars,
  role
FROM users
WHERE login42 LIKE 'local:%'
ORDER BY stars DESC;
```

## Expected Results After Full Test

### User Stars (after validating Smart Light)
- local:user1: 2 (started with) → 2-3
- local:user2: 3 (started with) → 4
- local:user3: 1 (started with) → 2
- local:user4: 0 (started with) → 1
- local:user5: 4 (started with) → 5
- local:user6: 0 (started with) → 1

### Project Statuses
- Smart Light Control: pending_validation → validated
- AI Security Sentry: (no submission yet)
- Environment Monitoring: (no submission yet)
- Smart Rover: validated (already)

## Common Issues to Watch For

1. **Cannot subscribe to module**: Check if user already has active subscription elsewhere
2. **Cannot unsubscribe**: Check if past 12-hour grace period
3. **Cannot resubmit rejected module**: Check if 2 days have passed since rejection
4. **Cannot file empty**: Need 4+ other modules submitted first
5. **Project submission not created**: All 6 modules must reach submitted/not_submitted status
6. **Master validation fails**: All 6 modules must have validations, rejected ones need feedback

## Reset Test Data
```bash
# Drop and recreate database
psql -U postgres -d makina_db -f backend/schema.sql

# Reload seed data
psql -U postgres -d makina_db -f backend/seed.sql

# Restart backend to reload modules
docker-compose restart backend
```
