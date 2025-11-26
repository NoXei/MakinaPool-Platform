#!/bin/bash

# Apply first login migration
# This script adds the first_login_completed field to the users table

echo "🔄 Applying first login migration..."

# Check if docker-compose is available
if command -v docker-compose &> /dev/null; then
    docker-compose exec db psql -U pooluser -d pool_platform -f /migrations/002_add_first_login_flag.sql
elif command -v docker &> /dev/null && docker compose version &> /dev/null; then
    docker compose exec db psql -U pooluser -d pool_platform -f /migrations/002_add_first_login_flag.sql
else
    echo "❌ Docker or docker-compose not found!"
    echo "Please run the migration manually:"
    echo "  psql -U pooluser -d pool_platform -f backend/migrations/002_add_first_login_flag.sql"
    exit 1
fi

echo "✅ Migration applied successfully!"
