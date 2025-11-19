# 42 Pool Platform

A modern, full-stack evaluation system for 42 school students. Built with React, TypeScript, Node.js/Express, and PostgreSQL.

## 🎯 Features

### User Roles
- **Poolers (Users)**: Students who can submit projects and earn stars
- **Masters**: Instructors who can validate/reject submissions and provide feedback
- **Admins**: Full platform control with user management, whitelist, and analytics

### Core Functionality
- ✅ 42 OAuth Authentication with whitelist validation
- ⭐ Star-based scoring system
- 📚 Project management with Markdown support
- 📝 Project submission and validation workflow
- 🏆 Leaderboard system
- 👥 User management and role assignment
- 📊 Admin dashboard with statistics
- 🎨 Modern UI with shadcn/ui components

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT + 42 OAuth 2.0
- **ORM**: Native pg driver with SQL

### Frontend
- **Framework**: React 18 with Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **State Management**: TanStack Query
- **Routing**: React Router v7

## 📁 Project Structure

```
42-pool-platform/
├── backend/               # Node.js/Express API
│   ├── src/
│   │   ├── config/       # Database configuration
│   │   ├── controllers/  # Route controllers
│   │   ├── middlewares/  # Auth & validation
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   └── types/        # TypeScript types
│   ├── schema.sql        # Database schema
│   └── package.json
│
├── frontend/             # React/Vite application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── hooks/        # Custom hooks
│   │   └── lib/          # Utilities
│   └── package.json
│
└── package.json          # Root workspace configuration
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- 42 API Application (create at https://profile.intra.42.fr/oauth/applications/new)

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd 42-pool-platform

# Install all dependencies (root, backend, and frontend)
npm run install:all
```

### 2. Database Setup

```bash
# Create database
createdb pool_platform

# Run schema
psql pool_platform < backend/schema.sql
```

### 3. Backend Configuration

```bash
cd backend

# Create .env file
cat > .env << EOF
# Server
PORT=3001
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=pool_platform
DB_USER=your_username
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this

# 42 OAuth
CLIENT_ID=your_42_client_id
CLIENT_SECRET=your_42_client_secret
REDIRECT_URI=http://localhost:3001/api/auth/callback
EOF

cd ..
```

### 4. Frontend Configuration

```bash
cd frontend

# Create .env file
echo "VITE_API_URL=http://localhost:3001/api" > .env

cd ..
```

### 5. Run Development Servers

```bash
# Run both backend and frontend concurrently
npm run dev

# Or run separately:
# Terminal 1 - Backend (http://localhost:3001)
npm run dev:backend

# Terminal 2 - Frontend (http://localhost:5173)
npm run dev:frontend
```

### 6. Initial Setup

1. **Add users to whitelist**: As admin, add 42 logins to the whitelist
2. **Create first admin**: Manually update a user's role in the database:
   ```sql
   UPDATE users SET role = 'admin' WHERE login42 = 'your_login';
   ```
3. **Create projects**: Use admin panel to create projects
4. **Assign masters**: Promote users to master role for validation rights

## 📡 API Endpoints

### Authentication
- `GET /api/auth/login` - Get 42 OAuth URL
- `GET /api/auth/callback` - OAuth callback handler
- `GET /api/auth/me` - Get current user

### Projects
- `GET /api/projects` - List all projects
- `GET /api/projects/:id` - Get project details
- `POST /api/projects` - Create project (admin only)
- `PUT /api/projects/:id` - Update project (admin only)
- `DELETE /api/projects/:id` - Delete project (admin only)

### Submissions
- `POST /api/submissions` - Submit a project
- `GET /api/submissions/my` - Get my submissions
- `GET /api/submissions` - List all submissions (master+)
- `POST /api/submissions/:id/validate` - Validate submission (master+)
- `POST /api/submissions/:id/reject` - Reject submission (master+)

### Users
- `GET /api/users` - List all users
- `GET /api/users/leaderboard` - Get leaderboard
- `PUT /api/users/:id/role` - Update user role (admin only)

### Admin
- `GET /api/admin/whitelist` - Get whitelist
- `POST /api/admin/whitelist` - Add to whitelist
- `DELETE /api/admin/whitelist/:id` - Remove from whitelist
- `GET /api/admin/stats` - Platform statistics

## 🏗️ Build for Production

```bash
# Build both frontend and backend
npm run build

# Start backend in production
npm run start:backend

# Serve frontend (use nginx or similar in production)
npm run start:frontend
```

## 🧪 Available Scripts

### Root Level
- `npm run dev` - Run both backend and frontend
- `npm run build` - Build both projects
- `npm run install:all` - Install all dependencies

### Backend
- `npm run dev:backend` - Start backend dev server
- `npm run build:backend` - Build backend

### Frontend
- `npm run dev:frontend` - Start frontend dev server  
- `npm run build:frontend` - Build frontend

## 🔐 Security Notes

- JWT tokens expire in 7 days (configurable)
- OAuth state parameter prevents CSRF
- Whitelist enforces access control
- Role-based authorization on all routes
- SQL injection protected (parameterized queries)

## 🆘 Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `psql -l`
- Verify database credentials in `backend/.env`
- Ensure all dependencies installed

### Frontend build errors
- Clear cache: `rm -rf frontend/node_modules frontend/.vite`
- Reinstall: `npm install --workspace=frontend`
- Check `frontend/.env` is configured

### OAuth errors
- Verify CLIENT_ID and CLIENT_SECRET in `backend/.env`
- Check callback URL matches in 42 app settings
- Ensure user is in whitelist table

## 📚 Resources

- [42 API Documentation](https://api.intra.42.fr/apidoc)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [shadcn/ui](https://ui.shadcn.com)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)

## 📄 License

MIT License - See LICENSE file for details

---

**Built for the 42 School Community**
