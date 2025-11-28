# Makina-Masters Integration Platform - Docker Guide

Complete guide for running the entire Makina-Masters Integration Platform with Docker.

## 🚀 Quick Start

### Prerequisites
- Docker 20.10+
- Docker Compose 2.0+

### Start Everything (Production)

```bash
# Build and start all services
docker compose up -d --build

# Or use Makefile
make prod-build
```

Access the application:
- **Frontend**: http://localhost
- **Backend API**: http://localhost:3001
- **Database**: localhost:5434

### Start Development Mode

```bash
# Development with hot reload
docker compose -f docker-compose.yml -f docker-compose.dev.yml up

# Or use Makefile
make dev
```

Access in development:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

## 📁 Architecture

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │ :80 (prod) or :5173 (dev)
       ▼
┌─────────────┐
│  Frontend   │ React + Vite + Nginx
│  Container  │
└──────┬──────┘
       │ :3001/api
       ▼
┌─────────────┐
│   Backend   │ Node.js + Express
│  Container  │
└──────┬──────┘
       │ :5432
       ▼
┌─────────────┐
│  PostgreSQL │ Database
│  Container  │
└─────────────┘
```

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Database
DATABASE_USER=pooladmin
DATABASE_PASSWORD=your_secure_password
DATABASE_NAME=pool_platform

# OAuth
CLIENT_ID=your_42_client_id
CLIENT_SECRET=your_42_client_secret

# JWT
JWT_SECRET=your_jwt_secret
```

### Production vs Development

**Production (`docker-compose.yml`):**
- Optimized builds
- No source code volumes
- Nginx serving static frontend
- Production Node.js settings

**Development (`docker-compose.dev.yml`):**
- Source code mounted as volumes
- Hot reload enabled
- Vite dev server
- Nodemon for backend

## 🛠️ Common Commands

### Using Makefile (Recommended)

```bash
# View all commands
make help

# Development
make dev              # Start dev environment
make dev-build        # Build and start dev

# Production
make prod             # Start production
make prod-build       # Build and start production

# Control
make stop             # Stop all services
make restart          # Restart all services
make down             # Stop and remove containers

# Logs
make logs             # View all logs
make logs-backend     # Backend logs only
make logs-frontend    # Frontend logs only
make logs-db          # Database logs only

# Database
make shell-db         # Open PostgreSQL shell
make db-backup        # Create backup
make db-reset         # Reset database

# Cleanup
make clean            # Remove everything
make prune            # Clean Docker system
```

### Using Docker Compose Directly

```bash
# Start services
docker compose up -d

# View logs
docker compose logs -f

# Stop services
docker compose down

# Rebuild
docker compose build

# Development mode
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

## 🏗️ Building Images

### Build All Services

```bash
docker compose build
```

### Build Specific Service

```bash
docker compose build backend
docker compose build frontend
```

### Build with No Cache

```bash
docker compose build --no-cache
```

## 📊 Monitoring

### Check Container Status

```bash
docker compose ps
# or
make status
```

### View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f postgres
```

### Health Checks

All services include health checks:

```bash
# View health status
docker compose ps

# Check specific container
docker inspect makinapool-backend | grep -A 10 Health
```

## 🗄️ Database Management

### Access Database Shell

```bash
make shell-db
# or
docker compose exec postgres psql -U pooladmin -d pool_platform
```

### Create Backup

```bash
make db-backup
# Creates backup in backups/ directory
```

### Restore from Backup

```bash
cat backups/backup_20251119_120000.sql | docker compose exec -T postgres psql -U pooladmin -d pool_platform
```

### Reset Database

```bash
make db-reset
# WARNING: This destroys all data!
```

## 🐛 Troubleshooting

### Container Won't Start

```bash
# Check logs
docker compose logs backend

# Rebuild without cache
docker compose build --no-cache backend
docker compose up -d
```

### Port Already in Use

Update ports in `.env`:

```env
DATABASE_PORT=5435  # Change if 5434 is in use
```

Or in `docker-compose.yml`:

```yaml
ports:
  - "3002:3001"  # Map to different host port
```

### Database Connection Issues

1. Verify database is healthy:
```bash
docker compose ps postgres
```

2. Check backend can reach database:
```bash
docker compose exec backend sh
ping postgres
```

3. Verify environment variables:
```bash
docker compose exec backend env | grep DATABASE
```

### Frontend Can't Connect to Backend

1. Check API URL in browser console
2. Verify backend is running:
```bash
curl http://localhost:3001/api/projects
```

3. Check CORS settings in backend

### Hot Reload Not Working (Dev Mode)

Ensure you're using development compose:
```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

Verify volumes are mounted:
```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml ps
```

## 🚀 Deployment

### Production Deployment

1. **Configure Environment**
```bash
cp .env.example .env
# Edit .env with production values
```

2. **Build Images**
```bash
docker compose build
```

3. **Start Services**
```bash
docker compose up -d
```

4. **Verify Health**
```bash
docker compose ps
make logs
```

### SSL/HTTPS Setup

For production with SSL, add a reverse proxy like Nginx or Traefik:

```yaml
# docker-compose.prod.yml
services:
  nginx-proxy:
    image: nginxproxy/nginx-proxy
    ports:
      - "443:443"
      - "80:80"
    volumes:
      - /var/run/docker.sock:/tmp/docker.sock:ro
      - ./certs:/etc/nginx/certs
```

### Scaling

Scale backend for high traffic:

```bash
docker compose up -d --scale backend=3
```

## 🧹 Cleanup

### Remove All Containers and Volumes

```bash
make clean
# or
docker compose down -v --rmi all
```

### Clean Docker System

```bash
make prune
# or
docker system prune -af --volumes
```

## 📝 Development Workflow

### Making Changes

1. **Backend Changes**
   - Edit files in `backend/`
   - Nodemon auto-reloads (dev mode)
   - Or restart: `docker compose restart backend`

2. **Frontend Changes**
   - Edit files in `frontend/`
   - Vite hot-reloads automatically (dev mode)

3. **Database Schema Changes**
   - Update `backend/schema.sql`
   - Reset database: `make db-reset`

### Testing Changes

```bash
# Rebuild after dependency changes
docker compose build backend

# View logs
make logs-backend

# Access container shell
make shell-backend
```

## 🔒 Security Best Practices

1. **Change Default Passwords**
   - Update all passwords in `.env`
   - Use strong, unique values

2. **Secure JWT Secret**
   ```bash
   # Generate secure secret
   openssl rand -base64 32
   ```

3. **Don't Commit Secrets**
   - Keep `.env` in `.gitignore`
   - Use secrets management in production

4. **Use HTTPS in Production**
   - Set up SSL certificates
   - Use reverse proxy

5. **Regular Updates**
   ```bash
   docker compose pull
   docker compose up -d
   ```

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
- [Database Setup](README.Docker.md)

---

**Need Help?** Check the troubleshooting section or create an issue on GitHub.
