#!/bin/bash
# Rebuild and restart gateway after route fixes

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Rebuild Gateway After Route Fix     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

# Show what was fixed
echo -e "\n${YELLOW}Changes made:${NC}"
echo "  1. ✅ Route order: mountConversation BEFORE mountAssets"
echo "  2. ✅ Assets routes: Specific paths (not wildcard)"
echo "  3. ✅ Conversation timeout: 60 seconds"
echo "  4. ✅ Better error handling"

# Rebuild gateway
echo -e "\n${YELLOW}[1/3] Rebuilding api-gateway...${NC}"
docker compose build api-gateway

# Restart gateway
echo -e "\n${YELLOW}[2/3] Restarting api-gateway...${NC}"
docker compose restart api-gateway

# Wait for healthy
echo -e "\n${YELLOW}[3/3] Waiting for gateway to be healthy...${NC}"
sleep 5

# Check status
STATUS=$(docker compose ps api-gateway | grep api-gateway || echo "not running")
if echo "$STATUS" | grep -q "running"; then
    echo -e "${GREEN}✓ Gateway is running${NC}"
else
    echo -e "${RED}✗ Gateway failed to start${NC}"
    echo "Check logs: docker compose logs api-gateway"
    exit 1
fi

# Test health
echo -e "\n${YELLOW}Testing gateway health...${NC}"
HEALTH=$(curl -s http://localhost:3000/health/live 2>&1 || echo "FAILED")
if echo "$HEALTH" | grep -q "ok"; then
    echo -e "${GREEN}✓ Gateway health check passed${NC}"
else
    echo -e "${RED}✗ Health check failed${NC}"
    echo "Response: $HEALTH"
fi

# Test conversation route
echo -e "\n${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║         Testing Routes                 ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

echo -e "\n${YELLOW}[1/3] Testing /api/v1/logo/chat via gateway...${NC}"
echo "Request: POST http://localhost:3000/api/v1/logo/chat"
echo "Body: {\"userID\":\"test\",\"user_input\":\"hello\"}"

RESPONSE=$(timeout 30 curl -s -w "\n%{http_code}" -X POST http://localhost:3000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"test","user_input":"hello"}' 2>&1 || echo -e "\nTIMEOUT")

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | head -n -1)

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✓ Success! (HTTP 200)${NC}"
    echo "Response: $(echo $BODY | head -c 150)..."
elif [ "$HTTP_CODE" = "TIMEOUT" ]; then
    echo -e "${YELLOW}⚠ Request timeout (still processing or slow)${NC}"
    echo "  This is OK if GEMINI_API_KEY is not set"
elif [ "$HTTP_CODE" = "502" ]; then
    echo -e "${RED}✗ Bad Gateway (conversation-service not reachable)${NC}"
    echo "  Check: docker compose logs conversation-service"
else
    echo -e "${YELLOW}⚠ Got HTTP $HTTP_CODE${NC}"
    echo "Response: $BODY"
fi

echo -e "\n${YELLOW}[2/3] Testing /api/v1/logo/backgrounds via gateway...${NC}"
BG_RESP=$(curl -s -w "\n%{http_code}" http://localhost:3000/api/v1/logo/backgrounds 2>&1)
BG_CODE=$(echo "$BG_RESP" | tail -n 1)

if [ "$BG_CODE" = "200" ]; then
    echo -e "${GREEN}✓ Assets route working (HTTP 200)${NC}"
else
    echo -e "${YELLOW}⚠ Got HTTP $BG_CODE${NC}"
fi

echo -e "\n${YELLOW}[3/3] Testing /api/v1/aiPhoto/categories via gateway...${NC}"
AI_RESP=$(curl -s -w "\n%{http_code}" http://localhost:3000/api/v1/aiPhoto/categories 2>&1)
AI_CODE=$(echo "$AI_RESP" | tail -n 1)

if [ "$AI_CODE" = "200" ]; then
    echo -e "${GREEN}✓ AI Photo Editor route working (HTTP 200)${NC}"
else
    echo -e "${YELLOW}⚠ Got HTTP $AI_CODE${NC}"
fi

# Summary
echo -e "\n${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║            Summary                     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

echo -e "\n✅ ${GREEN}Gateway rebuilt and restarted${NC}"
echo -e "\n📋 ${YELLOW}All routes now go through:${NC} http://localhost:3000"
echo -e "\n📖 ${YELLOW}Full routes documentation:${NC} GATEWAY_ROUTES.md"

echo -e "\n🧪 ${YELLOW}Test command:${NC}"
echo "curl -X POST http://localhost:3000/api/v1/logo/chat \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"userID\":\"002\",\"user_input\":\"xin chào\"}'"

echo -e "\n${GREEN}✨ Done!${NC}\n"
