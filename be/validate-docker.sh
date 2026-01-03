#!/bin/bash
# Docker Compose Validation Script
# Kiểm tra cấu hình docker-compose.yml

set -e

echo "🔍 Validating docker-compose.yml..."

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if docker-compose.yml exists
if [ ! -f "docker-compose.yml" ]; then
    echo -e "${RED}❌ docker-compose.yml not found!${NC}"
    exit 1
fi

echo -e "${GREEN}✓ docker-compose.yml exists${NC}"

# Validate syntax
echo -n "Checking YAML syntax... "
if docker compose config > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Valid${NC}"
else
    echo -e "${RED}✗ Invalid YAML${NC}"
    docker compose config
    exit 1
fi

# Check for duplicate port bindings
echo -e "\n📋 Port Bindings:"
docker compose config | grep -A1 "ports:" | grep -E "^\s+- \"[0-9]+" || true

# Count conversation services
echo -e "\n🔍 Checking for duplicate conversation services..."
CONV_COUNT=$(grep -c "conversation-service" docker-compose.yml || echo "0")
echo "Found $CONV_COUNT references to 'conversation-service'"

# Check if both old and new service names exist
if grep -q "conversation-service-fastapi:" docker-compose.yml; then
    echo -e "${RED}❌ Found duplicate: conversation-service-fastapi${NC}"
    exit 1
else
    echo -e "${GREEN}✓ No conversation-service-fastapi duplicate${NC}"
fi

if grep -q "^  conversation-service:" docker-compose.yml; then
    echo -e "${GREEN}✓ conversation-service exists${NC}"
else
    echo -e "${RED}❌ conversation-service not found${NC}"
    exit 1
fi

# Check port 8000 usage count
echo -e "\n🔌 Checking port 8000 bindings..."
PORT_8000_COUNT=$(grep -c '"8000:8000"' docker-compose.yml || echo "0")
echo "Port 8000 is bound $PORT_8000_COUNT time(s)"

if [ "$PORT_8000_COUNT" -eq 1 ]; then
    echo -e "${GREEN}✓ Port 8000 bound exactly once${NC}"
elif [ "$PORT_8000_COUNT" -gt 1 ]; then
    echo -e "${RED}❌ Port 8000 bound multiple times! This will cause conflict.${NC}"
    exit 1
else
    echo -e "${YELLOW}⚠ Port 8000 not bound${NC}"
fi

# Check for version field (should be removed)
if grep -q "^version:" docker-compose.yml; then
    echo -e "${YELLOW}⚠ Warning: 'version' field is obsolete and should be removed${NC}"
else
    echo -e "${GREEN}✓ No obsolete 'version' field${NC}"
fi

# List all services
echo -e "\n📦 Services defined:"
docker compose config --services | while read service; do
    echo -e "  ${GREEN}•${NC} $service"
done

# Check required environment variables
echo -e "\n🔐 Environment Variables Check:"

check_env() {
    if [ -z "${!1}" ]; then
        echo -e "  ${YELLOW}⚠${NC} $1 not set (using default or may fail)"
    else
        echo -e "  ${GREEN}✓${NC} $1 is set"
    fi
}

# Load .env if exists
if [ -f .env ]; then
    echo -e "${GREEN}✓ .env file found${NC}"
    source .env
else
    echo -e "${YELLOW}⚠ .env file not found${NC}"
fi

check_env "GEMINI_API_KEY"
check_env "R2_ACCESS_KEY"
check_env "R2_SECRET_KEY"
check_env "R2_ACCOUNT_ID"
check_env "R2_BUCKET_NAME"

echo -e "\n${GREEN}✅ Validation complete!${NC}"
echo -e "\nNext steps:"
echo -e "  1. ${YELLOW}docker compose down${NC} (cleanup old containers)"
echo -e "  2. ${YELLOW}docker compose build${NC} (build images)"
echo -e "  3. ${YELLOW}docker compose up -d${NC} (start services)"
echo -e "  4. ${YELLOW}docker compose ps${NC} (check status)"
