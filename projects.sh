#!/bin/bash
# Project Management Script for Makina-Master Integration Platform

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Detect docker-compose command
if command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE="docker-compose"
elif command -v docker &> /dev/null && docker compose version &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    echo "Error: Docker Compose not found"
    exit 1
fi

function print_usage() {
    echo "Usage: ./projects.sh [command]"
    echo ""
    echo "Commands:"
    echo "  load        - Load projects from projects.json into database"
    echo "  export      - Export current projects from database to JSON"
    echo "  validate    - Validate projects.json format"
    echo ""
}

function load_projects() {
    echo -e "${GREEN}Loading projects from JSON file...${NC}"
    
    if [ ! -f "backend/src/data/projects.json" ]; then
        echo "Error: backend/src/data/projects.json not found"
        exit 1
    fi
    
    # Trigger a backend restart to reload projects
    $DOCKER_COMPOSE restart backend
    
    echo -e "${GREEN}Projects loaded successfully${NC}"
}

function export_projects() {
    echo -e "${GREEN}Exporting projects to JSON...${NC}"
    
    DB_USER=${DATABASE_USER:-pooladmin}
    DB_NAME=${DATABASE_NAME:-pool_platform}
    
    QUERY="SELECT json_agg(json_build_object(
        'id', id::text,
        'title', title,
        'description', description,
        'subject_markdown', subject_markdown,
        'star_reward', star_reward
    )) FROM projects WHERE created_by IS NULL;"
    
    RESULT=$($DOCKER_COMPOSE exec -T postgres psql -U "$DB_USER" -d "$DB_NAME" -t -c "$QUERY")
    
    echo "$RESULT" | jq '.' > backend/src/data/projects_export.json
    
    echo -e "${GREEN}Projects exported to backend/src/data/projects_export.json${NC}"
}

function validate_projects() {
    echo -e "${YELLOW}Validating projects.json...${NC}"
    
    if [ ! -f "backend/src/data/projects.json" ]; then
        echo "Error: backend/src/data/projects.json not found"
        exit 1
    fi
    
    if ! jq empty backend/src/data/projects.json 2>/dev/null; then
        echo "Error: Invalid JSON format"
        exit 1
    fi
    
    echo -e "${GREEN}✓ Valid JSON format${NC}"
    
    # Check required fields
    VALID=$(jq '[.[] | select(
        has("id") and has("title") and has("description") and 
        has("subject_markdown") and has("star_reward")
    )] | length' backend/src/data/projects.json)
    
    TOTAL=$(jq 'length' backend/src/data/projects.json)
    
    if [ "$VALID" -eq "$TOTAL" ]; then
        echo -e "${GREEN}✓ All $TOTAL project(s) have required fields${NC}"
    else
        echo "Error: Some projects missing required fields"
        exit 1
    fi
}

case "$1" in
    load)
        load_projects
        ;;
    export)
        export_projects
        ;;
    validate)
        validate_projects
        ;;
    *)
        print_usage
        exit 1
        ;;
esac
