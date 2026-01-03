#!/bin/bash
# Diagnostic script to check why conversation-service is hanging

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Conversation Service Diagnostics    ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

# 1. Check if service is running
echo -e "\n${YELLOW}[1/6] Checking if service is running...${NC}"
if docker compose ps | grep -q "conversation-service.*running"; then
    echo -e "${GREEN}✓ Service is running${NC}"
else
    echo -e "${RED}✗ Service is NOT running${NC}"
    exit 1
fi

# 2. Check environment variables
echo -e "\n${YELLOW}[2/6] Checking environment variables...${NC}"
docker compose exec conversation-service sh -c 'echo "Checking env vars..."'

GEMINI_KEY=$(docker compose exec conversation-service env | grep GEMINI_API_KEY || echo "NOT_SET")
if echo "$GEMINI_KEY" | grep -q "NOT_SET"; then
    echo -e "${RED}✗ GEMINI_API_KEY is NOT set!${NC}"
    echo -e "${YELLOW}  This will cause requests to fail or hang!${NC}"
else
    echo -e "${GREEN}✓ GEMINI_API_KEY is set${NC}"
fi

MONGO_URI=$(docker compose exec conversation-service env | grep MONGO_URI || echo "NOT_SET")
if echo "$MONGO_URI" | grep -q "NOT_SET"; then
    echo -e "${RED}✗ MONGO_URI is NOT set!${NC}"
else
    echo -e "${GREEN}✓ MONGO_URI is set${NC}"
    echo "  $MONGO_URI"
fi

# 3. Check MongoDB connection
echo -e "\n${YELLOW}[3/6] Checking MongoDB connection...${NC}"
if docker compose exec conversation-service python -c "
from pymongo import MongoClient
import os
try:
    client = MongoClient(os.getenv('MONGO_URI', 'mongodb://mongo:27017/brand_assistant'), serverSelectionTimeoutMS=2000)
    client.server_info()
    print('✓ MongoDB connection OK')
except Exception as e:
    print(f'✗ MongoDB connection FAILED: {e}')
    exit(1)
" 2>&1; then
    echo -e "${GREEN}✓ MongoDB connection successful${NC}"
else
    echo -e "${RED}✗ MongoDB connection failed${NC}"
fi

# 4. Check recent logs for errors
echo -e "\n${YELLOW}[4/6] Checking recent logs for errors...${NC}"
ERRORS=$(docker compose logs conversation-service --tail=50 2>&1 | grep -i "error\|exception\|failed\|timeout" | head -5 || echo "")
if [ -z "$ERRORS" ]; then
    echo -e "${GREEN}✓ No recent errors in logs${NC}"
else
    echo -e "${RED}✗ Found errors in logs:${NC}"
    echo "$ERRORS"
fi

# 5. Test health endpoint
echo -e "\n${YELLOW}[5/6] Testing health endpoint...${NC}"
HEALTH=$(curl -s -m 3 http://localhost:8000/health 2>&1 || echo "TIMEOUT")
if echo "$HEALTH" | grep -q "ok"; then
    echo -e "${GREEN}✓ Health endpoint responding${NC}"
    echo "  Response: $HEALTH"
else
    echo -e "${RED}✗ Health endpoint failed${NC}"
    echo "  Response: $HEALTH"
fi

# 6. Test direct endpoint with timeout
echo -e "\n${YELLOW}[6/6] Testing /api/v1/logo/chat with 5 second timeout...${NC}"
echo "  Sending: {\"userID\":\"test\",\"user_input\":\"test\"}"

RESPONSE=$(timeout 5 curl -s -X POST http://localhost:8000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"test","user_input":"test"}' 2>&1 || echo "TIMEOUT")

if echo "$RESPONSE" | grep -q "message"; then
    echo -e "${GREEN}✓ Endpoint responding${NC}"
    echo "  Response: $(echo $RESPONSE | head -c 200)..."
elif echo "$RESPONSE" | grep -q "TIMEOUT"; then
    echo -e "${RED}✗ Request timed out after 5 seconds${NC}"
    echo -e "\n${YELLOW}Possible causes:${NC}"
    echo "  1. GEMINI_API_KEY missing or invalid"
    echo "  2. Gemini API is slow or down"
    echo "  3. Infinite loop in code"
    echo "  4. MongoDB query hanging"
elif echo "$RESPONSE" | grep -q "detail"; then
    echo -e "${YELLOW}⚠ Got error response${NC}"
    echo "  Response: $RESPONSE"
else
    echo -e "${RED}✗ Unexpected response${NC}"
    echo "  Response: $RESPONSE"
fi

# Summary
echo -e "\n${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║            Recommendations             ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

echo -e "\n${YELLOW}If requests are timing out:${NC}"
echo "1. Check GEMINI_API_KEY is set:"
echo "   docker compose exec conversation-service env | grep GEMINI_API_KEY"
echo ""
echo "2. View real-time logs:"
echo "   docker compose logs -f conversation-service"
echo ""
echo "3. Restart service:"
echo "   docker compose restart conversation-service"
echo ""
echo "4. Check if issue is in gateway proxy (test direct):"
echo "   curl -m 10 -X POST http://localhost:8000/api/v1/logo/chat \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"userID\":\"test\",\"user_input\":\"hello\"}'"
echo ""
echo "5. Increase timeout in Uvicorn (edit Dockerfile):"
echo "   CMD [\"uvicorn\", \"app.main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\", \"--timeout-keep-alive\", \"75\"]"
echo ""
