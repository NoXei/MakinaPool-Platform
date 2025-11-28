.PHONY: help dev prod build start stop restart logs clean status shell-db shell-backend

# Default target
help:
	@echo "Makina-Masters Integration Platform - Docker Commands"
	@echo ""
	@echo "Development:"
	@echo "  make dev           - Start development environment with hot reload"
	@echo "  make dev-build     - Build and start development environment"
	@echo ""
	@echo "Production:"
	@echo "  make prod          - Start production environment"
	@echo "  make prod-build    - Build and start production environment"
	@echo "  make build         - Build all Docker images"
	@echo ""
	@echo "Control:"
	@echo "  make start         - Start all services"
	@echo "  make stop          - Stop all services"
	@echo "  make restart       - Restart all services"
	@echo "  make down          - Stop and remove containers"
	@echo ""
	@echo "Monitoring:"
	@echo "  make logs          - View logs from all services"
	@echo "  make logs-backend  - View backend logs"
	@echo "  make logs-frontend - View frontend logs"
	@echo "  make logs-db       - View database logs"
	@echo "  make status        - Show container status"
	@echo ""
	@echo "Database:"
	@echo "  make shell-db      - Open PostgreSQL shell"
	@echo "  make db-backup     - Create database backup"
	@echo "  make db-reset      - Reset database (WARNING: destroys data)"
	@echo ""
	@echo "Utilities:"
	@echo "  make shell-backend - Open backend container shell"
	@echo "  make clean         - Remove all containers, volumes, and images"
	@echo "  make prune         - Clean up Docker system"

# Development commands
dev:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up

dev-build:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Production commands
prod:
	docker compose up -d

prod-build:
	docker compose up -d --build

build:
	docker compose build

# Control commands
start:
	docker compose start

stop:
	docker compose stop

restart:
	docker compose restart

down:
	docker compose down

# Logs
logs:
	docker compose logs -f

logs-backend:
	docker compose logs -f backend

logs-frontend:
	docker compose logs -f frontend

logs-db:
	docker compose logs -f postgres

# Status
status:
	docker compose ps

# Shell access
shell-db:
	docker compose exec postgres psql -U pooladmin -d pool_platform

shell-backend:
	docker compose exec backend sh

# Database operations
db-backup:
	@mkdir -p backups
	docker compose exec -T postgres pg_dump -U pooladmin pool_platform > backups/backup_$$(date +%Y%m%d_%H%M%S).sql
	@echo "Backup created in backups/"

db-reset:
	@echo "WARNING: This will destroy all data!"
	@read -p "Are you sure? (yes/no): " confirm && [ "$$confirm" = "yes" ] || exit 1
	docker compose down -v
	docker compose up -d postgres
	@echo "Database reset complete"

# Cleanup
clean:
	docker compose down -v --rmi all
	@echo "Cleaned up all containers, volumes, and images"

prune:
	docker system prune -af --volumes
	@echo "Docker system pruned"
