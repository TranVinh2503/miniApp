#!/bin/bash
# Test API Endpoint with correct payload
# Usage: ./test-api.sh

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     API Test - Logo Chat Service      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

# Test 1: Health Check
echo -e "\n${YELLOW}[1/4] Testing health endpoint...${NC}"
HEALTH=$(curl -s http://localhost:8000/health)
if echo "$HEALTH" | grep -q "ok"; then
    echo -e "${GREEN}✓ Service is healthy${NC}"
    echo "   Response: $HEALTH"
else
    echo -e "${RED}✗ Health check failed${NC}"
    exit 1
fi

# Test 2: Direct to Service
echo -e "\n${YELLOW}[2/4] Testing direct to conversation-service...${NC}"
echo "   POST http://localhost:8000/api/v1/logo/chat"
echo "   Body: {\"userID\":\"002\",\"user_input\":\"xin chào\"}"

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST http://localhost:8000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"002","user_input":"xin chào"}')

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | head -n -1)

echo "   HTTP Status: $HTTP_CODE"
if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✓ Direct call successful${NC}"
    echo "   Response: $BODY" | head -c 200
    echo "..."
else
    echo -e "${RED}✗ Failed with HTTP $HTTP_CODE${NC}"
    echo "   Response: $BODY"
fi

# Test 3: Via Gateway
echo -e "\n${YELLOW}[3/4] Testing via API Gateway...${NC}"
echo "   POST http://localhost:3000/api/v1/logo/chat"
echo "   Body: {\"userID\":\"u1\",\"user_input\":\"Tôi muốn thiết kế logo\"}"

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST http://localhost:3000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"u1","user_input":"Tôi muốn thiết kế logo"}')

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | head -n -1)

echo "   HTTP Status: $HTTP_CODE"
if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✓ Gateway call successful${NC}"
    
    # Parse JSON response
    MESSAGE=$(echo "$BODY" | grep -o '"message":"[^"]*"' | cut -d'"' -f4 | head -c 100)
    FINISHED=$(echo "$BODY" | grep -o '"finished":[^,}]*' | cut -d':' -f2)
    SESSION_ID=$(echo "$BODY" | grep -o '"sessionID":"[^"]*"' | cut -d'"' -f4)
    
    echo ""
    echo "   📝 Message: $MESSAGE..."
    echo "   🏁 Finished: $FINISHED"
    echo "   🔑 Session ID: $SESSION_ID"
else
    echo -e "${RED}✗ Failed with HTTP $HTTP_CODE${NC}"
    echo "   Response: $BODY"
fi

# Test 4: Error case (wrong field name)
echo -e "\n${YELLOW}[4/4] Testing error handling (wrong field name)...${NC}"
echo "   Body: {\"userID\":\"002\",\"text_input\":\"wrong field\"}"

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST http://localhost:8000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"002","text_input":"wrong field"}')

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | head -n -1)

echo "   HTTP Status: $HTTP_CODE"
if [ "$HTTP_CODE" = "422" ]; then
    echo -e "${GREEN}✓ Validation error handled correctly${NC}"
    echo "   Error: Field 'user_input' is required (not 'text_input')"
else
    echo -e "${YELLOW}⚠ Expected 422, got $HTTP_CODE${NC}"
fi

# Summary
echo -e "\n${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║              Summary                   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"

echo -e "\n✅ ${GREEN}Correct Request Format:${NC}"
echo '```json'
echo '{'
echo '  "userID": "002",'
echo '  "user_input": "xin chào"  ← NOTE: user_input NOT text_input'
echo '}'
echo '```'

echo -e "\n❌ ${RED}Wrong Format (will get 422 error):${NC}"
echo '```json'
echo '{'
echo '  "userID": "002",'
echo '  "text_input": "xin chào"  ← WRONG!'
echo '}'
echo '```'

echo -e "\n🔗 ${YELLOW}Endpoints:${NC}"
echo "   • Via Gateway:  http://localhost:3000/api/v1/logo/chat"
echo "   • Direct:       http://localhost:8000/api/v1/logo/chat"

echo -e "\n📖 Full API docs: ${BLUE}API_DOCS.md${NC}\n"
