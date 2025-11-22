# Docker Database Setup

This project uses Docker to containerize the PostgreSQL database for easier development and deployment.

## Prerequisites

- Docker installed on your system
- Docker Compose installed (either standalone `docker-compose` or the Docker Compose plugin `docker compose`)

## Quick Start

### 1. Start the Database Container

```bash
# Using Docker Compose v2 (plugin)
docker compose up -d

# Or using Docker Compose v1 (standalone)
docker-compose up -d

# Or use the convenient script (auto-detects version)
./db.sh start
```

This will:
- Pull the PostgreSQL 16 Alpine image
- Create a container named `makinapool-postgres`
- Initialize the database with the schema and seed data
- Expose PostgreSQL on port 5432

### 2. Verify the Database is Running

```bash
docker-compose ps
```

You should see the `makinapool-postgres` container running.

### 3. Check Database Logs

```bash
docker-compose logs postgres
```

### 4. Connect to the Database

Using `psql` inside the container:
```bash
docker-compose exec postgres psql -U pooladmin -d pool_platform
```

Or connect from your host machine:
```bash
psql -h localhost -p 5432 -U pooladmin -d pool_platform
```

## Configuration

Database configuration is managed through the `.env` file in the root directory:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=pool_platform
DATABASE_USER=pooladmin
DATABASE_PASSWORD=poolpassword
```

**⚠️ Security Note:** Change the default password in production environments!

## Common Commands

### Stop the Database

```bash
docker-compose stop
```

### Start the Database (after stopping)

```bash
docker-compose start
```

### Stop and Remove Containers

```bash
docker-compose down
```

### Stop and Remove Containers + Volumes (Destroys Data!)

```bash
docker-compose down -v
```

### Reset Database (Clean Start)

```bash
# Stop and remove everything including volumes
docker-compose down -v

# Start fresh
docker-compose up -d
```

### View Real-time Logs

```bash
docker-compose logs -f postgres
```

### Access PostgreSQL Shell

```bash
docker-compose exec postgres psql -U pooladmin -d pool_platform
```

## Database Initialization

The database is automatically initialized with:
1. **Schema** (`backend/schema.sql`) - Creates all tables, indexes, and triggers
2. **Seed Data** (`backend/seed.sql`) - Inserts initial test data

These scripts run only on the first container creation. If you need to re-initialize:
```bash
docker-compose down -v
docker-compose up -d
```

## Data Persistence

Database data is persisted in a Docker volume named `postgres_data`. This ensures your data survives container restarts and updates.

To backup the data:
```bash
docker-compose exec -T postgres pg_dump -U pooladmin pool_platform > backup.sql
```

To restore from backup:
```bash
cat backup.sql | docker-compose exec -T postgres psql -U pooladmin -d pool_platform
```

## Health Checks

The database container includes a health check that runs every 10 seconds. You can check the health status:

```bash
docker-compose ps
```

The container will show as "healthy" once PostgreSQL is ready to accept connections.

## Troubleshooting

### Port Already in Use

If port 5432 is already in use:
1. Change `DATABASE_PORT` in `.env` to a different port (e.g., 5433)
2. Update `backend/.env` accordingly
3. Restart: `docker-compose down && docker-compose up -d`

### Connection Refused

1. Check if the container is running: `docker-compose ps`
2. Check logs: `docker-compose logs postgres`
3. Verify health: `docker-compose ps` (should show "healthy")
4. Ensure your backend `.env` has `DATABASE_HOST=localhost`

### Schema Not Applied

The init scripts only run on first container creation. To force re-initialization:
```bash
docker-compose down -v
docker-compose up -d
```

## Production Considerations

For production deployments:

1. **Change Default Credentials**: Update username and password in `.env`
2. **Use Secrets**: Consider using Docker secrets or external secret management
3. **Configure Backups**: Set up automated backup scripts
4. **Resource Limits**: Add resource constraints in `docker-compose.yml`:
   ```yaml
   deploy:
     resources:
       limits:
         cpus: '1'
         memory: 1G
   ```
5. **Network Security**: Don't expose port 5432 publicly; use internal networks only
6. **Volume Backups**: Regularly backup the `postgres_data` volume
