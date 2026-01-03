# 🔴 ROOT CAUSE FOUND: Body Parser Issue

## Vấn đề
API qua gateway (port 3000) bị timeout, nhưng direct call (port 8000) works perfectly.

## Root Cause
**Express `express.json()` middleware đã consume request body stream TRƯỚC KHI proxy middleware được execute!**

### Flow hiện tại (BỊ LỖI):
```
Client Request
  ↓
[API Gateway]
  ├─ express.json() ← Parse body, CONSUME stream
  ├─ mountConversation routes
  ├─ http-proxy-middleware ← Stream đã empty! ❌
  ↓
[Conversation Service] ← Nhận request KHÔNG CÓ BODY
  ├─ Process... (timeout vì không có data)
  ❌ Gateway timeout waiting for response
```

## Evidence

### 1. Gateway logs show proxy executed:
```
🔀 Proxying POST /api/v1/logo/chat → http://conversation-service:8000/api/v1/logo/chat
```

### 2. Conversation service received request nhưng...
```bash
# Direct test từ gateway container - WORKS:
docker compose exec api-gateway wget --post-data='{"userID":"002","user_input":"test"}' \
  http://conversation-service:8000/api/v1/logo/chat

# Result: ✅ Full JSON response
```

### 3. Nhưng qua proxy - Request đến nhưng NO RESPONSE:
```
# Gateway log:
POST /api/v1/logo/chat - - ms - -
# No response time = hung request

# Conversation service log:
[EMPTY - no POST log] hoặc request với empty body
```

## Solution

### Option 1: Skip body parser cho proxy routes (RECOMMENDED)
```typescript
// server.ts
app.use(express.json({ limit: '10mb' }));

// Mount conversation routes BEFORE other routes
// And rewrite proxy to handle raw body
```

### Option 2: Use body-parser-rawbody
```typescript
import bodyParser from 'body-parser';
import rawBody from 'raw-body';

// Preserve raw body for proxy
app.use((req, res, next) => {
  rawBody(req, {
    length: req.headers['content-length'],
    limit: '10mb',
  }, (err, body) => {
    if (err) return next(err);
    req.rawBody = body;
    next();
  });
});
```

### Option 3: Rewrite body in proxy
```typescript
const mkProxy = createProxyMiddleware({
  target,
  changeOrigin: true,
  on: {
    proxyReq: (proxyReq, req, res) => {
      // Rewrite body from parsed JSON
      if (req.body && Object.keys(req.body).length > 0) {
        const bodyData = JSON.stringify(req.body);
        proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
      }
    }
  }
});
```

## Next Steps
1. Implement Option 3 (rewrite body in proxy) - simplest
2. Test API through gateway
3. Verify conversation service receives full request body
4. Confirm response returns to client

## Files to Modify
- `api-gateway/src/routes/conversation.ts` - Add body rewrite in proxyReq handler
