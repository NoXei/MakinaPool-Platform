# 🚀 Quick Reference

## One-Time Setup

```bash
# 1. Install everything
npm install

# 2. Setup environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit both .env files with your config

# 3. Create database
createdb pool_platform
psql pool_platform < backend/schema.sql

# 4. Start development
npm run dev
```

## Daily Commands

```bash
# Start both frontend and backend
npm run dev

# Start only backend (port 3001)
npm run dev:backend

# Start only frontend (port 5173)
npm run dev:frontend

# Build everything
npm run build

# Build backend only
npm run build:backend

# Build frontend only
npm run build:frontend
```

## Database Commands

```bash
# Connect to database
psql pool_platform

# View all tables
\dt

# View users
SELECT * FROM users;

# View projects
SELECT * FROM projects;

# View whitelist
SELECT * FROM whitelist;

# Make user admin
UPDATE users SET role = 'admin' WHERE login42 = 'your_login';

# Make user master
UPDATE users SET role = 'master' WHERE login42 = 'their_login';

# Add to whitelist
INSERT INTO whitelist (login42) VALUES ('student_login');

# Exit
\q
```

## Troubleshooting Commands

```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Check if ports are in use
lsof -i :3001  # Backend
lsof -i :5173  # Frontend

# Test backend health
curl http://localhost:3001/health

# View backend logs (if using pm2 or similar)
npm run dev:backend

# Clear frontend cache
cd frontend && rm -rf node_modules .vite && npm install

# Clear backend cache
cd backend && rm -rf node_modules dist && npm install

# Reinstall everything from root
rm -rf node_modules backend/node_modules frontend/node_modules
npm install
```

## Project Structure

```
42-pool-platform/
├── backend/          # Node.js API (port 3001)
├── frontend/         # React app (port 5173)
├── package.json      # Root workspace config
└── README.md         # Main documentation
```

## Important Files

```
backend/.env          # Backend config (create from .env.example)
frontend/.env         # Frontend config (create from .env.example)
backend/schema.sql    # Database schema
```

## Access URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/health

## Key API Endpoints

```bash
# Authentication
GET  /api/auth/login
GET  /api/auth/callback
GET  /api/auth/me

# Projects
GET  /api/projects
POST /api/projects              # Admin only

# Submissions
POST /api/submissions
GET  /api/submissions/my
POST /api/submissions/:id/validate  # Master+

# Admin
GET  /api/admin/whitelist
POST /api/admin/whitelist
GET  /api/admin/stats
```

## Environment Variables

### Backend (.env)
```env
PORT=3001
DB_NAME=pool_platform
DB_USER=your_user
DB_PASSWORD=your_password
JWT_SECRET=your-secret-key
CLIENT_ID=42_oauth_id
CLIENT_SECRET=42_oauth_secret
REDIRECT_URI=http://localhost:3001/api/auth/callback
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001/api
```

## Common Tasks

### Add new user to whitelist
```sql
INSERT INTO whitelist (login42) VALUES ('new_student');
```

### Check user role
```sql
SELECT login42, role FROM users WHERE login42 = 'username';
```

### View submission statistics
```sql
SELECT status, COUNT(*) FROM submissions GROUP BY status;
```

### Reset database (DANGER!)
```bash
psql pool_platform < backend/schema.sql
```

## Git Commands (if using version control)

```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Merged monorepo"

# Ignore sensitive files (already in .gitignore)
# - .env files
# - node_modules
# - dist folders
```

## Documentation

- 📖 **README.md** - Main project documentation
- 🚀 **SETUP_GUIDE.md** - Detailed setup instructions
- ✅ **CHECKLIST.md** - Pre-launch checklist
- 📊 **MERGE_SUMMARY.md** - What was merged and how
- ⚡ **QUICK_REFERENCE.md** - This file

---

**Need Help?** Check SETUP_GUIDE.md for detailed instructions!
