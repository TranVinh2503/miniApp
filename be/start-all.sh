#!/bin/bash
# Complete Docker Workflow - Build, Run, Test
# Usage: ./start-all.sh

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  Docker Compose - Complete Workflow   ║${NC}"
echo -e "${BLUE}╔════════════════════════════════════════╝${NC}"

# Step 1: Validate
echo -e "\n${YELLOW}[1/5] Validating docker-compose.yml...${NC}"
if [ -f "./validate-docker.sh" ]; then
    ./validate-docker.sh
else
    echo -e "${YELLOW}⚠ Validation script not found, skipping...${NC}"
fi

# Step 2: Cleanup
echo -e "\n${YELLOW}[2/5] Cleaning up old containers...${NC}"
docker compose down || true
echo -e "${GREEN}✓ Cleanup complete${NC}"

# Step 3: Build
echo -e "\n${YELLOW}[3/5] Building images...${NC}"
docker compose build --progress=plain
echo -e "${GREEN}✓ Build complete${NC}"

# Step 4: Start
echo -e "\n${YELLOW}[4/5] Starting services...${NC}"
docker compose up -d
echo -e "${GREEN}✓ Services started${NC}"

# Step 5: Wait and check health
echo -e "\n${YELLOW}[5/5] Waiting for services to be healthy...${NC}"
sleep 5

echo -e "\n📊 Service Status:"
docker compose ps

# Check if services are running
echo -e "\n🏥 Health Checks:"

check_service() {
    SERVICE=$1
    if docker compose ps | grep "$SERVICE" | grep -q "running"; then
        echo -e "  ${GREEN}✓${NC} $SERVICE is running"
    else
        echo -e "  ${RED}✗${NC} $SERVICE is NOT running"
        return 1
    fi
}

check_service "conversation-service"
check_service "api-gateway"
check_service "mongo"
check_service "ai-photo-editor"
check_service "assets-job"

# Wait a bit more for healthchecks
echo -e "\n⏳ Waiting 10 seconds for healthchecks..."
sleep 10

echo -e "\n📊 Updated Status:"
docker compose ps

# Test endpoints
echo -e "\n${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║         Testing Endpoints              ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

test_endpoint() {
    NAME=$1
    URL=$2
    
    echo -e "\n🔍 Testing: $NAME"
    echo -e "   URL: $URL"
    
    if curl -s -f -m 5 "$URL" > /dev/null 2>&1; then
        echo -e "   ${GREEN}✓ Success${NC}"
        return 0
    else
        echo -e "   ${RED}✗ Failed${NC}"
        return 1
    fi
}

# Test health endpoints
test_endpoint "API Gateway Health" "http://localhost:3000/health/live" || true
test_endpoint "Conversation Service Health" "http://localhost:8000/health" || true
test_endpoint "Assets Job Health" "http://localhost:5001/health" || true

# Test the main API
echo -e "\n${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║      Testing Logo Chat API             ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

echo -e "\n📤 Sending POST to http://localhost:3000/api/v1/logo/chat"
echo -e "   Payload: {\"userID\":\"002\",\"user_input\":\"xin chào\"}"

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST http://localhost:3000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"002","user_input":"xin chào"}' 2>&1 || echo "000")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | head -n -1)

echo -e "\n📥 Response:"
echo -e "   HTTP Status: $HTTP_CODE"

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "   ${GREEN}✓ Success!${NC}"
    echo -e "\n   Body (first 500 chars):"
    echo "$BODY" | head -c 500
    echo ""
elif [ "$HTTP_CODE" = "000" ]; then
    echo -e "   ${RED}✗ Connection failed${NC}"
    echo -e "   Error: $BODY"
else
    echo -e "   ${YELLOW}⚠ Got HTTP $HTTP_CODE${NC}"
    echo -e "\n   Body:"
    echo "$BODY"
fi

# Final summary
echo -e "\n${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║            Summary                     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

echo -e "\n🔗 Service URLs:"
echo -e "   • API Gateway:          ${GREEN}http://localhost:3000${NC}"
echo -e "   • Conversation Service: ${GREEN}http://localhost:8000${NC}"
echo -e "   • AI Photo Editor:      ${GREEN}http://localhost:3001${NC}"
echo -e "   • Assets Job:           ${GREEN}http://localhost:5001${NC}"
echo -e "   • MongoDB:              ${GREEN}mongodb://localhost:27017${NC}"
echo -e "   • PostgreSQL:           ${GREEN}postgresql://localhost:5432${NC}"

echo -e "\n📋 Useful commands:"
echo -e "   • View logs:        ${YELLOW}docker compose logs -f${NC}"
echo -e "   • Stop services:    ${YELLOW}docker compose down${NC}"
echo -e "   • Restart service:  ${YELLOW}docker compose restart <service>${NC}"
echo -e "   • Service status:   ${YELLOW}docker compose ps${NC}"

echo -e "\n✨ ${GREEN}All done!${NC}\n"
