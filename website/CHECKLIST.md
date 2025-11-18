# ✅ Pre-Launch Checklist

Use this checklist before running the application for the first time.

## 1. Environment Setup

### Backend Configuration
- [ ] Copy environment file: `cp backend/.env.example backend/.env`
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
