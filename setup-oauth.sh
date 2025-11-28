#!/bin/bash
# 42 OAuth Configuration Helper Script

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== 42 OAuth Configuration Helper ===${NC}\n"

ENV_FILE="backend/.env"

if [ ! -f "$ENV_FILE" ]; then
    echo -e "${RED}Error: backend/.env file not found!${NC}"
    echo "Please run this script from the project root directory."
    exit 1
fi

# Check if already configured
current_client_id=$(grep "^CLIENT_ID=" "$ENV_FILE" | cut -d'=' -f2)
current_client_secret=$(grep "^CLIENT_SECRET=" "$ENV_FILE" | cut -d'=' -f2)

if [ "$current_client_id" != "your_42_oauth_client_id" ] && [ -n "$current_client_id" ]; then
    echo -e "${YELLOW}OAuth credentials appear to be already configured.${NC}"
    echo -e "Current CLIENT_ID: ${current_client_id}"
    read -p "Do you want to update them? (y/N): " update
    if [ "$update" != "y" ] && [ "$update" != "Y" ]; then
        echo "Configuration cancelled."
        exit 0
    fi
fi

echo -e "${GREEN}Step 1: Create a 42 API Application${NC}"
echo -e "  1. Go to: ${BLUE}https://profile.intra.42.fr/oauth/applications/new${NC}"
echo -e "  2. Fill in:"
echo -e "     - Name: Makina-Masters Integration Platform (or any name)"
echo -e "     - Redirect URI: ${BLUE}http://localhost:3001/api/auth/callback${NC}"
echo -e "     - Scopes: public (default)"
echo -e "  3. Click Submit"
echo -e "  4. Copy your Client UID and Secret\n"

read -p "Press Enter when you have created your 42 application..."

echo ""
read -p "Enter your Client UID: " client_id

if [ -z "$client_id" ]; then
    echo -e "${RED}Error: Client ID cannot be empty${NC}"
    exit 1
fi

echo ""
read -sp "Enter your Client Secret: " client_secret
echo ""

if [ -z "$client_secret" ]; then
    echo -e "${RED}Error: Client Secret cannot be empty${NC}"
    exit 1
fi

# Backup existing .env
cp "$ENV_FILE" "$ENV_FILE.backup"
echo -e "\n${GREEN}✓ Backed up existing .env to .env.backup${NC}"

# Update the .env file
sed -i "s|^CLIENT_ID=.*|CLIENT_ID=$client_id|" "$ENV_FILE"
sed -i "s|^CLIENT_SECRET=.*|CLIENT_SECRET=$client_secret|" "$ENV_FILE"

echo -e "${GREEN}✓ Updated backend/.env with OAuth credentials${NC}\n"

echo -e "${YELLOW}Next steps:${NC}"
echo -e "  1. Restart the backend: ${BLUE}npm run dev${NC}"
echo -e "  2. Login as Admin (username: Admin, password: admin123)"
echo -e "  3. Go to Admin Dashboard → Whitelist Management"
echo -e "  4. Add 42 login usernames that should have access"
echo -e "  5. Users can now login with 42 OAuth!\n"

echo -e "${GREEN}✓ Configuration complete!${NC}"
