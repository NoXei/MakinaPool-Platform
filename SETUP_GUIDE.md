# 42 Pool Platform - Setup Guide

## Project Structure

```
42-pool-platform/
├── backend/              # Node.js/Express API server
│   ├── src/
│   │   ├── config/      # Database configuration
│   │   ├── controllers/ # Route controllers
│   │   ├── middlewares/ # Authentication & validation
│   │   ├── routes/      # API routes
│   │   ├── services/    # Business logic (OAuth, etc.)
│   │   └── types/       # TypeScript type definitions
│   ├── schema.sql       # PostgreSQL database schema
│   ├── package.json     # Backend dependencies
│   ├── tsconfig.json    # TypeScript config
│   └── .env.example     # Environment variables template
│
├── frontend/            # React/Vite application
│   ├── src/
│   │   ├── components/  # React components (including shadcn/ui)
│   │   ├── pages/       # Page components
│   │   ├── hooks/       # Custom React hooks
│   │   ├── lib/         # Utilities and helpers
│   │   ├── App.tsx      # Main app component
│   │   ├── main.tsx     # Entry point
│   │   └── index.css    # Global styles
│   ├── public/          # Static assets
│   ├── package.json     # Frontend dependencies
│   ├── vite.config.ts   # Vite configuration
│   └── .env.example     # Environment variables template
│
├── package.json         # Root workspace configuration
├── README.md            # Main project documentation
└── .gitignore           # Git ignore rules
```

## Quick Start

### 1. Install All Dependencies

```bash
cd /home/taha/Downloads/website
npm install
```

This will install root dependencies and both backend and frontend dependencies.

### 2. Database Setup

**Option A: Docker (Recommended)**

```bash
# Start PostgreSQL container (will auto-initialize with schema)
docker-compose up -d

# Verify database is running
docker-compose ps

# Check logs
docker-compose logs postgres
```

The Docker setup automatically:
- Creates the PostgreSQL container
- Initializes the database with schema and seed data
- Persists data in a Docker volume

See [README.Docker.md](README.Docker.md) for detailed Docker instructions.

**Quick Database Commands** (with Docker):

```bash
# Use the database management script
./db.sh start      # Start database
./db.sh stop       # Stop database
./db.sh status     # Check status
./db.sh logs       # View logs
./db.sh shell      # Open psql shell
./db.sh backup     # Create backup
./db.sh health     # Check health
```

**Option B: Manual PostgreSQL Setup**

```bash
# Create PostgreSQL database
createdb pool_platform

# Run the schema
psql pool_platform < backend/schema.sql
```

### 3. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your configuration:

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=pool_platform
DB_USER=your_db_username
DB_PASSWORD=your_db_password

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this

# 42 OAuth (get from https://profile.intra.42.fr/oauth/applications/new)
CLIENT_ID=your_42_oauth_client_id
CLIENT_SECRET=your_42_oauth_client_secret
REDIRECT_URI=http://localhost:3001/api/auth/callback

# CORS
FRONTEND_URL=http://localhost:5173
```

### 4. Configure Frontend

```bash
cd ../frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:3001/api
```

### 5. Run the Application

From the root directory:

```bash
# Run both backend and frontend concurrently
npm run dev
```

Or run them separately in different terminals:

```bash
# Terminal 1 - Backend (http://localhost:3001)
npm run dev:backend

# Terminal 2 - Frontend (http://localhost:5173)
npm run dev:frontend
```

## Initial Setup

### 1. Create First Admin User

After first login with 42 OAuth, manually set your user as admin:

```sql
psql pool_platform

UPDATE users SET role = 'admin' WHERE login42 = 'your_42_login';
```

### 2. Add Users to Whitelist

Use the admin panel or directly in database:

```sql
INSERT INTO whitelist (login42) VALUES ('student_login42');
```

### 3. Create Projects

Use the admin dashboard to create projects with:
- Title and description
- Markdown-formatted subject/instructions
- Star rewards

### 4. Assign Masters

Promote users to master role for validation rights:

```sql
UPDATE users SET role = 'master' WHERE login42 = 'master_login42';
```

## Available Scripts

### Root Level
- `npm run dev` - Run both backend and frontend
- `npm run build` - Build both projects
- `npm run dev:backend` - Run backend only
- `npm run dev:frontend` - Run frontend only
- `npm run build:backend` - Build backend only
- `npm run build:frontend` - Build frontend only

### Backend (from backend/)
- `npm run dev` - Start dev server with hot reload
- `npm run build` - Compile TypeScript
- `npm start` - Run compiled code

### Frontend (from frontend/)
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code

## Technology Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 5
- **Language**: TypeScript
- **Database**: PostgreSQL 14+
- **Authentication**: JWT + 42 OAuth 2.0
- **Database Driver**: pg (native PostgreSQL)

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite 5
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives)
- **State Management**: TanStack Query
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod

## Features

### User Roles
- **Poolers**: Submit projects and earn stars
- **Masters**: Validate/reject submissions
- **Admins**: Full platform control

### Core Functionality
- 42 OAuth authentication with whitelist
- Project submission and validation workflow
- Star-based scoring system
- Leaderboard
- Admin dashboard with statistics
- User management
- Markdown support for project subjects

## API Endpoints

### Authentication
- `GET /api/auth/login` - Get OAuth URL
- `GET /api/auth/callback` - OAuth callback
- `GET /api/auth/me` - Current user

### Projects
- `GET /api/projects` - List projects
- `GET /api/projects/:id` - Project details
- `POST /api/projects` - Create (admin)
- `PUT /api/projects/:id` - Update (admin)
- `DELETE /api/projects/:id` - Delete (admin)

### Submissions
- `POST /api/submissions` - Submit project
- `GET /api/submissions/my` - My submissions
- `GET /api/submissions` - All submissions (master+)
- `POST /api/submissions/:id/validate` - Validate (master+)
- `POST /api/submissions/:id/reject` - Reject (master+)

### Users
- `GET /api/users` - List users
- `GET /api/users/leaderboard` - Leaderboard
- `PUT /api/users/:id/role` - Update role (admin)

### Admin
- `GET /api/admin/whitelist` - Whitelist
- `POST /api/admin/whitelist` - Add to whitelist
- `DELETE /api/admin/whitelist/:id` - Remove
- `GET /api/admin/stats` - Statistics

## Troubleshooting

### Backend won't start
- Check PostgreSQL: `psql -l`
- Verify `.env` credentials
- Check port 3001 is free: `lsof -i :3001`

### Frontend won't start
- Clear cache: `rm -rf .vite node_modules`
- Reinstall: `npm install`
- Check port 5173 is free: `lsof -i :5173`

### Database connection errors
- Ensure PostgreSQL is running: `sudo systemctl status postgresql`
- Verify database exists: `psql -l | grep pool_platform`
- Test connection: `psql pool_platform`

### OAuth errors
- Verify CLIENT_ID and CLIENT_SECRET in `backend/.env`
- Check callback URL in 42 app settings matches REDIRECT_URI
- Ensure user is in whitelist table

## Development Tips

1. **Hot Reload**: Both backend and frontend support hot reload during development
2. **Database Changes**: After schema changes, re-run `schema.sql`
3. **TypeScript**: Both projects use strict TypeScript - fix type errors before committing
4. **API Testing**: Use tools like Postman or curl to test API endpoints
5. **Environment Variables**: Never commit `.env` files

## Production Deployment

### Backend
```bash
cd backend
npm run build
NODE_ENV=production npm start
```

### Frontend
```bash
cd frontend
npm run build
# Serve the dist/ folder with nginx or similar
```

### Environment Variables
Update production URLs in:
- `backend/.env` - Set `NODE_ENV=production`, update database credentials
- `frontend/.env` - Set `VITE_API_URL` to production API URL

## License

MIT License

---

**Built for the 42 School Community** 🚀
