# First Login Welcome Card Feature

## Overview
This feature displays a welcome card with platform rules and guidelines to users on their first login to the MakinaPool Platform. The card appears automatically after authentication and requires users to read the entire content before they can proceed.

## Features

### User Experience
- **Automatic Display**: Shows automatically on first login (both OAuth and local login)
- **Read Requirement**: Users must scroll to the bottom to enable the "I Understand" button
- **One-Time Display**: Only shows once per user, tracked in the database
- **Responsive Design**: Works on all screen sizes with proper mobile support
- **Clear Content**: Organized rules, workflow, and important notes

### Content Sections
1. **Platform Rules**: Core rules about module subscriptions, validation, and stars
2. **Project Workflow**: Step-by-step guide on how to work with projects
3. **Important Notes**: Critical information about submissions, conduct, and support

### Technical Implementation

#### Database Changes
- Added `first_login_completed` boolean field to `users` table
- Default value: `FALSE` for new users
- Migration file: `backend/migrations/002_add_first_login_flag.sql`

#### Backend Changes
1. **Type Updates** (`backend/src/types/index.ts`):
   - Added `first_login_completed: boolean` to `User` interface

2. **Controller Updates** (`backend/src/controllers/auth.controller.ts`):
   - Updated `loginLocal()` to include `first_login_completed` in response
   - Updated `me()` to include `first_login_completed` in response
   - Added `completeFirstLogin()` endpoint to mark flag as true

3. **Route Updates** (`backend/src/routes/auth.routes.ts`):
   - Added `POST /auth/complete-first-login` route

#### Frontend Changes
1. **New Component** (`frontend/src/components/WelcomeCard.tsx`):
   - Modal dialog with scrollable content
   - Tracks scroll position to enable confirmation button
   - Displays platform rules, workflow, and guidelines
   - Uses shadcn/ui components (Dialog, ScrollArea, Button, etc.)

2. **API Client Updates** (`frontend/src/lib/api.ts`):
   - Added `first_login_completed` to User interface
   - Added `completeFirstLogin()` method

3. **Auth Context Updates** (`frontend/src/contexts/AuthContext.tsx`):
   - Added `showWelcome` state management
   - Shows welcome card when `first_login_completed` is false
   - Calls API to mark first login as completed when user closes the card
   - Updates user state after completion

## Installation & Setup

### 1. Apply Database Migration

Option A - Using Docker Compose:
```bash
./apply-first-login-migration.sh
```

Option B - Manual Migration:
```bash
# If using Docker
docker-compose exec db psql -U pooluser -d pool_platform -f /migrations/002_add_first_login_flag.sql

# If using local PostgreSQL
psql -U pooluser -d pool_platform -f backend/migrations/002_add_first_login_flag.sql
```

### 2. Rebuild and Restart Services

```bash
# Stop services
docker-compose down

# Rebuild backend (includes new migration)
docker-compose build backend

# Start services
docker-compose up -d
```

### 3. Verify Installation

1. Create a new test user (or reset existing user):
```sql
UPDATE users SET first_login_completed = FALSE WHERE login42 = 'test_user';
```

2. Login with that user
3. Welcome card should appear automatically
4. Scroll to bottom and click "I Understand, Let's Start!"
5. Card should not appear on subsequent logins

## Customization

### Modifying Welcome Content
Edit `frontend/src/components/WelcomeCard.tsx` to customize:
- Platform rules
- Workflow steps
- Important notes
- Styling and icons

### Changing Behavior
- **Show to existing users**: Modify the migration file to set `first_login_completed = FALSE` for all users
- **Disable feature**: Set all users to `first_login_completed = TRUE` in the database
- **Change scroll requirement**: Adjust the `handleScroll` function threshold in `WelcomeCard.tsx`

## API Endpoints

### GET /auth/me
Returns user information including `first_login_completed` status.

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "login42": "username",
    "display_name": "User Name",
    "email": "user@example.com",
    "avatar_url": "https://...",
    "stars": 0,
    "role": "user",
    "first_login_completed": false,
    "created_at": "2025-11-24T..."
  }
}
```

### POST /auth/complete-first-login
Marks the user's first login as completed.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true
}
```

## Files Changed/Created

### New Files
- `backend/migrations/002_add_first_login_flag.sql`
- `frontend/src/components/WelcomeCard.tsx`
- `apply-first-login-migration.sh`
- `FIRST_LOGIN_FEATURE.md` (this file)

### Modified Files
- `backend/schema.sql`
- `backend/src/types/index.ts`
- `backend/src/controllers/auth.controller.ts`
- `backend/src/routes/auth.routes.ts`
- `frontend/src/lib/api.ts`
- `frontend/src/contexts/AuthContext.tsx`

## Troubleshooting

### Welcome Card Not Showing
1. Check database: `SELECT first_login_completed FROM users WHERE login42 = 'your_username';`
2. Verify migration was applied: `\d users` should show `first_login_completed` column
3. Check browser console for errors
4. Verify backend is returning the field in `/auth/me` response

### Migration Fails
- Ensure database is running: `docker-compose ps`
- Check migration file syntax
- Verify user has proper permissions
- Try applying manually with psql

### Button Stays Disabled
- Ensure you scroll all the way to the bottom of the content
- Check browser console for JavaScript errors
- Verify scroll detection logic in `WelcomeCard.tsx`

## Future Enhancements
- [ ] Add version tracking for rules (show when rules change)
- [ ] Add checkbox for each rule section
- [ ] Track which sections were read
- [ ] Add rule acknowledgment signature
- [ ] Make content configurable from admin panel
- [ ] Add multilingual support
