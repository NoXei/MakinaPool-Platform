# ✅ Team-Based Module System Checklist

**Last Updated**: November 24, 2025  
**Status**: Implementation Complete - Ready for Testing

This checklist tracks the implementation of the team-based collaborative module system.

# ✅ Team-Based Module System Checklist

**Last Updated**: November 24, 2025  
**Status**: Implementation Complete - Ready for Testing

This checklist tracks the implementation of the team-based collaborative module system.

---

## Phase 1: Backend Implementation ✅ COMPLETE

### Database Schema ✅
- [x] Dropped old `submissions` and `feedback` tables
- [x] Created `modules` table with project_id, title, description_file_path, display_order
- [x] Created `module_subscriptions` table with status enum (subscribed, submitted, not_submitted, validated, rejected)
- [x] Created `project_submissions` table with status enum (pending_validation, validated, partially_validated, rejected)
- [x] Added partial unique index `idx_one_active_subscription_per_user` to enforce single active subscription
- [x] Added foreign key constraints with CASCADE deletes
- [x] Added CHECK constraints for status enums
- [x] Created migration script: `backend/migrations/001_team_based_redesign.sql`

### TypeScript Types ✅
- [x] Updated `backend/src/types/index.ts` with new interfaces:
  - Module interface
  - ModuleSubscription interface  
  - ProjectSubmission interface
- [x] Removed obsolete Submission and Feedback interfaces
- [x] Added proper status type unions

### Projects Data Structure ✅
- [x] Restructured `backend/src/data/projects.json`:
  - Removed Print-a-Bot project (ID: 550e8400-e29b-41d4-a716-446655440001)
  - Added Video Showcase Platform (ID: 8a7f5e3d-2b4c-4f1a-9d6e-3c8b1a5f7e9d)
  - Added `modules` array to each project (6 modules per project)
  - Removed `star_reward` field from project level
- [x] Total: 8 projects with 48 modules

### Module Content Files ✅
- [x] Created `backend/src/data/subjects/smart-light/` (6 files: 01-06)
- [x] Created `backend/src/data/subjects/ai-security-sentry/` (6 files: 01-06)
- [x] Created `backend/src/data/subjects/environment-monitoring/` (6 files: 01-06)
- [x] Created `backend/src/data/subjects/smart-rover/` (6 files: 01-06)
- [x] Created `backend/src/data/subjects/line-follower/` (6 files: 01-06)
- [x] Created `backend/src/data/subjects/smart-gatekeeper/` (6 files: 01-06)
- [x] Created `backend/src/data/subjects/gyro-stabilizer/` (6 files: 01-06)
- [x] Created `backend/src/data/subjects/video-showcase/` (6 files: 01-06)
- [x] Total: 48 markdown files with module specifications

### Controllers ✅
- [x] Created `backend/src/controllers/modules.controller.ts`:
  - getProjectModules() - Returns modules with subscription status and markdown content
  - subscribeToModule() - Validates single active subscription, checks availability
  - unsubscribeFromModule() - Enforces 12-hour grace period
  - submitModule() - Enforces 2-day retry timeout, auto-creates project_submission
  - fileEmptySubmission() - Requires 4+ other modules submitted
  - forceUnsubscribe() - Admin-only forced removal
- [x] Refactored `backend/src/controllers/submissions.controller.ts`:
  - validateProject() - Team validation with array of 6 module validations
  - getAllSubmissions() - Returns project submissions with modules JSON aggregate
  - getPendingSubmissions() - Filters out projects where master participates
  - Removed old submit(), validate(), reject(), getMySubmissions() methods

### Services ✅
- [x] Created `backend/src/services/modules.loader.ts`:
  - Reads modules from projects.json
  - Idempotent INSERT ... ON CONFLICT DO UPDATE
  - Validates file existence for description_file_path
  - Logs statistics on startup

### Routes ✅
- [x] Created `backend/src/routes/modules.routes.ts`:
  - GET /api/projects/:project_id/modules
  - POST /api/modules/:module_id/subscribe
  - POST /api/modules/:module_id/unsubscribe
  - POST /api/modules/:module_id/submit
  - POST /api/modules/:module_id/file-empty
  - DELETE /api/modules/:module_id/subscription/:user_id (admin/master only)
- [x] Updated `backend/src/routes/submissions.routes.ts`:
  - GET /api/submissions
  - GET /api/submissions/pending
  - POST /api/submissions/projects/:project_id/validate
  - Removed old routes (POST /api/submissions, PUT validate, PUT reject)

### Application Setup ✅
- [x] Updated `backend/src/index.ts`:
  - Imported modulesRoutes
  - Imported loadModules from modules.loader
  - Mounted modulesRoutes at /api
  - Called await loadModules() on startup

### Seed Data ✅
- [x] Updated `backend/seed.sql`:
  - 8 test users with fixed UUIDs (admin, master, user1-6)
  - Test scenario 1: Smart Light Control - all 6 modules submitted, pending validation
  - Test scenario 2: AI Security Sentry - 4/6 claimed, 2/6 submitted
  - Test scenario 3: Environment Monitoring - 1 rejected (past timeout), 1 subscribed
  - Test scenario 4: Smart Rover - fully validated with feedback

---

## Phase 2: Frontend Implementation ✅ COMPLETE

### API Client ✅
- [x] Updated `frontend/src/lib/api.ts`:
  - Removed: submitProject(), getMySubmissions(), validateSubmission(), rejectSubmission()
  - Added: getAllSubmissions(), getPendingSubmissions(), validateProject()
  - Added: getProjectModules(), subscribeToModule(), unsubscribeFromModule()
  - Added: submitModule(), fileEmptySubmission(), forceUnsubscribe()

### Components ✅
- [x] Created `frontend/src/components/ModuleCard.tsx`:
  - Visual status badges for 5 subscription states
  - User avatar display with ownership indicator
  - Contextual action buttons (Subscribe, Unsubscribe, Submit, File Empty, Retry)
  - Validation feedback display
  - Star badge for validated modules
  - Locked state for claimed modules
- [x] Created `frontend/src/components/TeamAvatarStack.tsx`:
  - Stacked avatar display with overlap
  - Status icons overlaid (checkmark, clock, X)
  - Tooltip showing member details
  - Overflow counter for large teams
- [x] Created `frontend/src/components/ProjectTeamStatus.tsx`:
  - Three progress bars (Claimed, Submitted, Validated)
  - Percentage calculations
  - Milestone celebration messages

### Pages ✅
- [x] Refactored `frontend/src/pages/Project.tsx`:
  - Grid of 6 ModuleCard components
  - ProjectTeamStatus widget
  - Confirmation dialogs for all actions
  - Real-time updates after actions
  - Project overview section
  - Removed individual submission UI
  - Backed up old version to Project.old.tsx
- [x] Refactored `frontend/src/pages/MastersBoard.tsx`:
  - Project-level validation interface
  - All 6 modules displayed per project
  - Individual pass/fail checkbox per module
  - Feedback textarea per module
  - Pass count display (X/6)
  - Enforces feedback for rejected modules
  - Single validation submission for entire team
  - Backed up old version to MastersBoard.old.tsx

---

## Phase 3: Documentation ✅ COMPLETE

### Implementation Docs ✅
- [x] Created `TEAM_BASED_IMPLEMENTATION.md`:
  - Complete implementation overview
  - Database schema changes
  - API endpoints documentation
  - Business rules explanation
  - File modification list
  - Testing checklist
  - Production checklist

### Testing Guide ✅
- [x] Created `TESTING_GUIDE.md`:
  - Test user credentials
  - Test scenario descriptions
  - API testing curl commands
  - UI testing flow (user/master/admin)
  - Database verification queries
  - Expected results
  - Common issues troubleshooting
  - Reset instructions

---

## Phase 4: Testing & Deployment 🔄 IN PROGRESS

### Pre-Testing Setup
- [x] Docker containers running (postgres, backend, frontend)
- [ ] Database migration executed
- [ ] Seed data loaded
- [ ] Backend modules loaded from JSON

### Backend API Testing
- [ ] GET /api/projects/:id/modules - Returns all 6 modules
- [ ] POST /api/modules/:id/subscribe - Success & constraint validation
- [ ] POST /api/modules/:id/unsubscribe - Grace period enforcement
- [ ] POST /api/modules/:id/submit - Submission & project_submission creation
- [ ] POST /api/modules/:id/file-empty - Requirement validation
- [ ] POST /api/submissions/projects/:id/validate - Team validation
- [ ] GET /api/submissions/pending - Returns pending projects

### Frontend UI Testing
- [ ] Project page displays 6 modules correctly
- [ ] ModuleCard status badges render properly
- [ ] Subscribe/Unsubscribe dialogs work
- [ ] Submit module workflow functions
- [ ] File empty submission works
- [ ] ProjectTeamStatus shows correct progress
- [ ] MastersBoard displays pending projects
- [ ] Individual module validation works
- [ ] Star awards display correctly

### Integration Testing
- [ ] Full workflow: Subscribe → Submit → Validate → Stars
- [ ] Team workflow: 6 users, different modules
- [ ] Rejection workflow: Reject → Wait 2 days → Retry
- [ ] Empty submission: 4 submitted → File empty → All ready
- [ ] Constraint: Cannot have 2 active subscriptions
- [ ] Auto-creation: project_submissions when 6 ready
- [ ] Master validation: Cannot validate own participation

### Database Verification
- [ ] module_subscriptions tracking correctly
- [ ] project_submissions created automatically
- [ ] Stars awarded correctly per module
- [ ] Partial unique index preventing double subscriptions
- [ ] Time constraints working (12 hours, 2 days)

---

## Phase 5: Production Deployment ⏳ PENDING

### Database Migration
- [ ] Backup existing production database
- [ ] Run migration script in transaction
- [ ] Verify table structure
- [ ] Check constraints and indexes
- [ ] Test rollback procedure

### Backend Deployment
- [ ] Update environment variables
- [ ] Deploy new backend code
- [ ] Verify modules load from projects.json
- [ ] Check all API endpoints responding
- [ ] Monitor error logs

### Frontend Deployment
- [ ] Build production bundle
- [ ] Deploy to hosting
- [ ] Verify API connectivity
- [ ] Test user flows
- [ ] Check responsive design

### Post-Deployment
- [ ] Monitor system performance
- [ ] Check query performance (add indexes if needed)
- [ ] Verify star calculations
- [ ] Test with real users
- [ ] Gather feedback

---

## Environment Setup (Current System)

### Backend Configuration ✅
- [x] Docker Compose configured
- [x] PostgreSQL container running
- [x] Environment variables set
- [x] JWT authentication working
- [x] 42 OAuth integration functional

### Frontend Configuration ✅
- [x] Vite dev server configured
- [x] API URL pointing to backend
- [x] Routes configured
- [x] Authentication context working

### Ports ✅
- [x] Backend: 3001
- [x] Frontend: 5173
- [x] PostgreSQL: 5432

---

## Quick Commands

### Start Services
```bash
docker compose up -d
```

### Check Container Status
```bash
docker compose ps
```

### View Backend Logs
```bash
docker compose logs -f backend
```

### Run Migration
```bash
docker compose exec postgres psql -U postgres -d makina_db -f /docker-entrypoint-initdb.d/migrations/001_team_based_redesign.sql
```

### Load Seed Data
```bash
docker compose exec postgres psql -U postgres -d makina_db -f /docker-entrypoint-initdb.d/seed.sql
```

### Restart Backend (to reload modules)
```bash
docker compose restart backend
```

### Access Database
```bash
docker compose exec postgres psql -U postgres -d makina_db
```

---

## Next Steps

1. **Run Migration** - Execute migration script to update database schema
2. **Load Seed Data** - Insert test users and scenarios
3. **Test API** - Verify all endpoints work correctly
4. **Test UI** - Verify frontend components and workflows
5. **Integration Test** - Complete end-to-end user flows
6. **Performance** - Monitor and optimize queries
7. **Documentation** - Update user-facing docs
8. **Deploy** - Push to production environment

---

## Status Summary

| Component | Status | Notes |
|-----------|--------|-------|
| Database Schema | ✅ Complete | Migration script ready |
| Backend Controllers | ✅ Complete | All 6 module methods + team validation |
| Backend Routes | ✅ Complete | 9 new/updated endpoints |
| Backend Services | ✅ Complete | Modules loader implemented |
| Module Content | ✅ Complete | 48 markdown files created |
| Frontend Components | ✅ Complete | 3 new components |
| Frontend Pages | ✅ Complete | 2 pages refactored |
| API Client | ✅ Complete | 8 methods updated |
| Seed Data | ✅ Complete | 4 test scenarios |
| Documentation | ✅ Complete | 2 comprehensive guides |
| Testing | 🔄 In Progress | Ready to begin |
| Deployment | ⏳ Pending | After testing |

**Overall Progress**: 90% Complete (Implementation done, testing in progress)

**Overall Progress**: 90% Complete (Implementation done, testing in progress)

---

## Reference Documentation

- **Implementation Details**: `TEAM_BASED_IMPLEMENTATION.md`
- **Testing Guide**: `TESTING_GUIDE.md`
- **Setup Guide**: `SETUP_GUIDE.md`
- **Docker Guide**: `DOCKER_GUIDE.md`
- **Quick Reference**: `QUICK_REFERENCE.md`
- [ ] Set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- [ ] Set `JWT_SECRET` (use a strong random string)
- [ ] Set `CLIENT_ID` from 42 OAuth app
- [ ] Set `CLIENT_SECRET` from 42 OAuth app
- [ ] Verify `REDIRECT_URI=http://localhost:3001/api/auth/callback`
- [ ] Set `FRONTEND_URL=http://localhost:5173`

### Frontend Configuration
- [ ] Copy environment file: `cp frontend/.env.example frontend/.env`
- [ ] Set `VITE_API_URL=http://localhost:3001/api`

## 2. Database Setup

- [ ] PostgreSQL is installed and running
- [ ] Create database: `createdb pool_platform`
- [ ] Run schema: `psql pool_platform < backend/schema.sql`
- [ ] Verify tables created: `psql pool_platform -c "\dt"`

## 3. 42 OAuth Application

- [ ] Created OAuth app at https://profile.intra.42.fr/oauth/applications/new
- [ ] Set redirect URI to: `http://localhost:3001/api/auth/callback`
- [ ] Copied CLIENT_ID to backend/.env
- [ ] Copied CLIENT_SECRET to backend/.env

## 4. Dependencies

- [ ] Node.js 18+ is installed
- [ ] Run `npm install` from root directory
- [ ] Verify backend dependencies installed
- [ ] Verify frontend dependencies installed

## 5. Ports Available

- [ ] Port 3001 is free (backend)
- [ ] Port 5173 is free (frontend)

Check with:
```bash
lsof -i :3001
lsof -i :5173
```

## 6. File Structure Verification

- [ ] `backend/src/` contains controllers, routes, middlewares
- [ ] `frontend/src/` contains components, pages, hooks, lib
- [ ] Root `package.json` exists with workspace configuration
- [ ] `.gitignore` exists at root level

## 7. First Run

```bash
# From root directory
npm run dev
```

Expected output:
- Backend: "Database connected successfully" on port 3001
- Frontend: Vite dev server on port 5173

## 8. Access the Application

- [ ] Open browser to http://localhost:5173
- [ ] See login page with "Login with 42" button
- [ ] Click login redirects to 42 OAuth
- [ ] After OAuth, redirected back to application

## 9. First User Setup

After first login:

```sql
# Connect to database
psql pool_platform

# Make yourself admin
UPDATE users SET role = 'admin' WHERE login42 = 'your_login';

# Add users to whitelist (or use admin panel)
INSERT INTO whitelist (login42) VALUES ('student1'), ('student2');

# Exit
\q
```

## 10. Verify Core Features

- [ ] Admin can access /admin dashboard
- [ ] Admin can create projects
- [ ] Admin can manage whitelist
- [ ] Admin can see statistics
- [ ] Masters can access /masters board
- [ ] Users can see projects on /home
- [ ] Users can submit projects

## Troubleshooting

### Backend won't start
```bash
# Check PostgreSQL
psql -l

# Check .env file
cat backend/.env

# Check database connection
psql pool_platform -c "SELECT * FROM users LIMIT 1;"
```

### Frontend won't connect to backend
```bash
# Check backend is running
curl http://localhost:3001/health

# Check frontend .env
cat frontend/.env

# Should show: VITE_API_URL=http://localhost:3001/api
```

### OAuth errors
- Verify CLIENT_ID and CLIENT_SECRET match 42 app
- Check REDIRECT_URI is exactly `http://localhost:3001/api/auth/callback`
- Ensure user is in whitelist table

### Database errors
```bash
# Verify database exists
psql -l | grep pool_platform

# Check tables
psql pool_platform -c "\dt"

# Expected tables: users, projects, submissions, whitelist, admin_activity
```

## Common Issues

### "EADDRINUSE" error
Port already in use. Kill process or change port in .env

### "Connection refused" to database
PostgreSQL not running: `sudo systemctl start postgresql`

### "Invalid credentials" on login
User not in whitelist. Add to whitelist table or via admin panel

### TypeScript errors
```bash
# Rebuild
npm run build:backend
npm run build:frontend
```

---

## ✅ Ready to Go!

Once all items are checked, your application should be fully functional!

**Access Points:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api
- Health Check: http://localhost:3001/health

**Default Ports:**
- Backend: 3001
- Frontend: 5173
- PostgreSQL: 5432

**Documentation:**
- Main README: `README.md`
- Setup Guide: `SETUP_GUIDE.md`
- This Checklist: `CHECKLIST.md`
- Merge Summary: `MERGE_SUMMARY.md`
