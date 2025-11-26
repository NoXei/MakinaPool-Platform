#!/bin/bash
# Database Management Script for Makina-Master Integration Platform

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Detect docker-compose command (v1 vs v2)
if command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE="docker-compose"
elif command -v docker &> /dev/null && docker compose version &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    echo -e "${RED}Error: Neither 'docker-compose' nor 'docker compose' command found${NC}"
    echo "Please install Docker and Docker Compose first"
    exit 1
fi

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

DB_USER=${DATABASE_USER:-pooladmin}
DB_NAME=${DATABASE_NAME:-pool_platform}

function print_usage() {
    echo "Usage: ./db.sh [command]"
    echo ""
    echo "Commands:"
    echo "  start       - Start the database container"
    echo "  stop        - Stop the database container"
    echo "  restart     - Restart the database container"
    echo "  status      - Show database container status"
    echo "  logs        - Show database logs"
    echo "  shell       - Open psql shell"
    echo "  reset       - Reset database (WARNING: Destroys all data)"
    echo "  backup      - Create database backup"
    echo "  restore     - Restore from backup file"
    echo "  health      - Check database health"
    echo ""
}

function start_db() {
    echo -e "${GREEN}Starting database container...${NC}"
    $DOCKER_COMPOSE up -d postgres
    echo -e "${GREEN}Database started successfully${NC}"
}

function stop_db() {
    echo -e "${YELLOW}Stopping database container...${NC}"
    $DOCKER_COMPOSE stop postgres
    echo -e "${GREEN}Database stopped${NC}"
}

function restart_db() {
    echo -e "${YELLOW}Restarting database container...${NC}"
    $DOCKER_COMPOSE restart postgres
    echo -e "${GREEN}Database restarted${NC}"
}

function show_status() {
    echo -e "${GREEN}Database container status:${NC}"
    $DOCKER_COMPOSE ps postgres
}

function show_logs() {
    echo -e "${GREEN}Database logs (Ctrl+C to exit):${NC}"
    $DOCKER_COMPOSE logs -f postgres
}

function open_shell() {
    echo -e "${GREEN}Opening PostgreSQL shell...${NC}"
    $DOCKER_COMPOSE exec postgres psql -U "$DB_USER" -d "$DB_NAME"
}

function reset_db() {
    echo -e "${RED}WARNING: This will destroy all data in the database!${NC}"
    read -p "Are you sure you want to continue? (yes/no): " confirm
    if [ "$confirm" = "yes" ]; then
        echo -e "${YELLOW}Stopping and removing database container...${NC}"
        $DOCKER_COMPOSE down -v
        echo -e "${GREEN}Starting fresh database...${NC}"
        $DOCKER_COMPOSE up -d postgres
        echo -e "${GREEN}Database reset complete${NC}"
    else
        echo -e "${YELLOW}Reset cancelled${NC}"
    fi
}

function backup_db() {
    BACKUP_FILE="backup_$(date +%Y%m%d_%H%M%S).sql"
    echo -e "${GREEN}Creating backup: $BACKUP_FILE${NC}"
    $DOCKER_COMPOSE exec -T postgres pg_dump -U "$DB_USER" "$DB_NAME" > "$BACKUP_FILE"
    echo -e "${GREEN}Backup created successfully: $BACKUP_FILE${NC}"
}

function restore_db() {
    if [ -z "$2" ]; then
        echo -e "${RED}Error: Please specify backup file${NC}"
        echo "Usage: ./db.sh restore <backup_file.sql>"
        exit 1
    fi
    
    BACKUP_FILE="$2"
    if [ ! -f "$BACKUP_FILE" ]; then
        echo -e "${RED}Error: Backup file not found: $BACKUP_FILE${NC}"
        exit 1
    fi
    
    echo -e "${YELLOW}Restoring from backup: $BACKUP_FILE${NC}"
    cat "$BACKUP_FILE" | $DOCKER_COMPOSE exec -T postgres psql -U "$DB_USER" -d "$DB_NAME"
    echo -e "${GREEN}Restore complete${NC}"
}

function check_health() {
    echo -e "${GREEN}Checking database health...${NC}"
    if $DOCKER_COMPOSE exec postgres pg_isready -U "$DB_USER" -d "$DB_NAME" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Database is healthy and accepting connections${NC}"
        echo ""
        echo -e "${GREEN}Connection details:${NC}"
        echo "  Host: localhost"
        echo "  Port: ${DATABASE_PORT:-5432}"
        echo "  Database: $DB_NAME"
        echo "  User: $DB_USER"
    else
        echo -e "${RED}✗ Database is not responding${NC}"
        exit 1
    fi
}

# Main command handler
case "$1" in
    start)
        start_db
        ;;
    stop)
        stop_db
        ;;
    restart)
        restart_db
        ;;
    status)
        show_status
        ;;
    logs)
        show_logs
        ;;
    shell)
        open_shell
        ;;
    reset)
        reset_db
        ;;
    backup)
        backup_db
        ;;
    restore)
        restore_db "$@"
        ;;
    health)
        check_health
        ;;
    *)
        print_usage
        exit 1
        ;;
esac
