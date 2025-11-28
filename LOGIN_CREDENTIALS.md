# Test Login Credentials

## Local Login Accounts

Two test accounts have been created for local development:

### Admin Account
- **Username**: `Admin`
- **Password**: `admin123`
- **Role**: Administrator
- **Access**: Full platform control, user management, whitelist management, analytics

### Master Account  
- **Username**: `Master`
- **Password**: `admin123`
- **Role**: Master/Instructor
- **Access**: Can validate/reject submissions, provide feedback

## How to Login

1. Open the application at: **http://localhost:5173**
2. Click on "Admin Login" to expand the local login form
3. Enter one of the usernames above and password `admin123`
4. Click "Login"

## 42 OAuth Login

⚠️ **Currently Not Configured** - The "Login with 42" button will show an error because OAuth credentials are not set up.

To enable 42 OAuth authentication:

### Quick Setup (Recommended)

Use the interactive setup script:

```bash
./setup-oauth.sh
```

This script will guide you through the process step-by-step.

### Manual Setup

### Step 1: Create a 42 API Application

1. Go to: https://profile.intra.42.fr/oauth/applications/new
2. Fill in the application details:
   - **Name**: Makina-Masters Integration Platform (or any name you prefer)
   - **Redirect URI**: `http://localhost:3001/api/auth/callback`
   - **Scopes**: Select `public` (default)
3. Click "Submit" to create the application
4. You'll receive a **Client ID** and **Client Secret** - keep these safe!

### Step 2: Update Backend Configuration

Edit `backend/.env` and replace the placeholder values:

```env
# 42 OAuth Configuration
CLIENT_ID=your_actual_uid_from_42
CLIENT_SECRET=your_actual_secret_from_42
REDIRECT_URI=http://localhost:3001/api/auth/callback
```

### Step 3: Restart the Backend

```bash
# Stop the current server (Ctrl+C)
# Then restart
npm run dev
```

### Step 4: Add Users to Whitelist

Even with OAuth configured, users must be in the whitelist:

1. Login as Admin (using local login above)
2. Go to Admin Dashboard → Whitelist Management
3. Add 42 login usernames (e.g., `jdoe`, `asmith`)
4. Users can now login with their 42 accounts

### Testing OAuth

After configuration:
1. Click "Login with 42" on the login page
2. You'll be redirected to 42's authorization page
3. Authorize the application
4. You'll be redirected back and logged in automatically

**Note**: For production, update the redirect URI to your production domain in both:
- The 42 API application settings
- `backend/.env` REDIRECT_URI variable

## First Time Setup Checklist

- [x] Database containerized and running
- [x] Schema and seed data loaded
- [x] Admin and Master accounts created
- [x] Backend running on port 3001
- [x] Frontend running on port 5173
- [ ] Configure 42 OAuth (optional, only if you want 42 login)

## Troubleshooting

### Can't login with Admin/Master
- Make sure you're using the exact username: `Admin` or `Master` (case-sensitive)
- Password is: `admin123`
- Make sure you expanded the "Admin Login" section

### 42 OAuth not working
- You need to configure CLIENT_ID and CLIENT_SECRET in `backend/.env`
- Users must be in the whitelist table
- Redirect URI must match exactly: `http://localhost:3001/api/auth/callback`

### Database connection errors
- Make sure database is running: `docker compose ps`
- Check database port in `backend/.env` matches `.env` (port 5434)
- Test connection: `./db.sh health`

## Quick Commands

```bash
# Start the application
npm run dev

# Access database shell
./db.sh shell

# Check database health
./db.sh health

# View logs
./db.sh logs
```

## Default Passwords Security Note

⚠️ **IMPORTANT**: The default password `admin123` is for development only. 

For production:
1. Change passwords immediately
2. Use strong, unique passwords
3. Consider disabling local login and using OAuth only
4. Enable proper password policies
