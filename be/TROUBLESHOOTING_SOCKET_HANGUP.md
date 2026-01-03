# 🔍 TROUBLESHOOTING: Socket Hang Up Error

## Vấn đề hiện tại
Request đến `/api/v1/logo/chat` bị **hang** và sau đó timeout với lỗi:
```
Error: socket hang up
```

## Nguyên nhân có thể

### 1. ❌ GEMINI_API_KEY chưa được set hoặc sai
Conversation service cần GEMINI_API_KEY để gọi Gemini AI. Nếu thiếu key, request sẽ hang hoặc timeout.

### 2. ❌ Timeout quá ngắn
Default timeout của Uvicorn/FastAPI có thể quá ngắn cho AI requests (thường mất 5-30 giây).

### 3. ❌ MongoDB connection issue
Service không kết nối được MongoDB để lưu session.

### 4. ❌ Gateway timeout
API Gateway có thể timeout trước khi conversation service response.

---

## 🔧 GIẢI PHÁP - Chạy từng bước

### Bước 1: Kiểm tra GEMINI_API_KEY

```bash
# Check xem GEMINI_API_KEY có được set không
docker compose exec conversation-service env | grep GEMINI_API_KEY

# Kỳ vọng: GEMINI_API_KEY=AIza...
# Nếu thấy GEMINI_API_KEY= (trống) hoặc không có → ĐÂY LÀ VẤN ĐỀ!
```

**Nếu thiếu GEMINI_API_KEY:**

1. Tạo/edit file `.env` ở root:
```bash
nano .env
# Hoặc
code .env
```

2. Thêm vào:
```bash
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

3. Restart services:
```bash
docker compose down
docker compose up -d
```

### Bước 2: Kiểm tra logs real-time

```bash
# Mở 2 terminals

# Terminal 1: Watch conversation-service logs
docker compose logs -f conversation-service

# Terminal 2: Send request
curl -v -X POST http://localhost:3000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"002","user_input":"xin chào"}'
```

**Quan sát logs để xem:**
- Có error nào về GEMINI_API_KEY không?
- Có error về MongoDB không?
- Request có đến conversation-service không?
- Có timeout error không?

### Bước 3: Test direct (bypass gateway)

```bash
# Test trực tiếp conversation-service với timeout 30 giây
curl -v -m 30 -X POST http://localhost:8000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"test","user_input":"hello"}'
```

**Kết quả có thể:**
- ✅ Nhận response → Gateway timeout, không phải service issue
- ❌ Still timeout → Service issue (GEMINI_API_KEY hoặc code)
- ❌ Error 500 → Check logs

### Bước 4: Kiểm tra MongoDB connection

```bash
docker compose exec conversation-service python -c "
from pymongo import MongoClient
import os
try:
    client = MongoClient(os.getenv('MONGO_URI', 'mongodb://mongo:27017/brand_assistant'))
    print('MongoDB OK:', client.server_info()['version'])
except Exception as e:
    print('MongoDB FAILED:', e)
"
```

### Bước 5: Fix timeout trong Uvicorn

Nếu issue là timeout, cần tăng timeout settings:

**Option A: Sửa Dockerfile (Recommended)**

Edit `Conversation_service/Dockerfile`:
```dockerfile
# Thay dòng cuối:
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

# Thành:
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--timeout-keep-alive", "75", "--timeout-graceful-shutdown", "30"]
```

Sau đó rebuild:
```bash
docker compose build conversation-service
docker compose up -d conversation-service
```

**Option B: Fix gateway proxy timeout**

Edit `api-gateway/src/routes/conversation.ts`:

```typescript
const mkProxy = createProxyMiddleware({
  target,
  changeOrigin: true,
  timeout: 60000,  // 60 seconds
  proxyTimeout: 60000,  // 60 seconds
  on: { proxyReq: addForwardHeaders },
  pathRewrite: (path: string, req: Request): string => (req as any).originalUrl
});
```

Rebuild gateway:
```bash
docker compose build api-gateway
docker compose restart api-gateway
```

### Bước 6: Thêm mock response (Temporary fix)

Nếu GEMINI_API_KEY không có, tạm thời dùng mock response để test:

Edit `Conversation_service/app/api/v1/chat_router.py`:

```python
@router.post("/chat", response_model=ChatResponse)
def chat_with_bot(req: ChatRequest):
    try:
        # TEMPORARY: Mock response for testing without Gemini API
        import os
        if not os.getenv('GEMINI_API_KEY'):
            return ChatResponse(
                message="[MOCK] Xin chào! Đây là mock response vì thiếu GEMINI_API_KEY. Vui lòng thêm key để sử dụng AI thật.",
                finished=False,
                receiverID="chatbot_brand_assistant",
                sessionID="mock-session-123",
            )
        
        # Original code...
        session_id, sess_data = get_or_create_session(req.userID)
        # ... rest of code
```

Restart:
```bash
docker compose restart conversation-service
```

---

## 🧪 QUICK TEST

Chạy commands này để diagnose:

```bash
# 1. Check env
echo "=== Checking GEMINI_API_KEY ==="
docker compose exec conversation-service env | grep GEMINI_API_KEY

# 2. Check MongoDB
echo -e "\n=== Checking MongoDB ==="
docker compose exec conversation-service python -c "
from pymongo import MongoClient
import os
c = MongoClient(os.getenv('MONGO_URI', 'mongodb://mongo:27017'))
print('MongoDB OK')
"

# 3. Check service logs
echo -e "\n=== Recent logs ==="
docker compose logs conversation-service --tail=20

# 4. Test with timeout
echo -e "\n=== Testing endpoint (30s timeout) ==="
timeout 30 curl -X POST http://localhost:8000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"test","user_input":"test"}' \
  || echo "TIMEOUT or ERROR"
```

---

## 📋 CHECKLIST

- [ ] GEMINI_API_KEY được set trong `.env`
- [ ] Restart services sau khi thêm env
- [ ] MongoDB đang chạy và accessible
- [ ] Logs không có error về connection
- [ ] Test direct endpoint (bypass gateway)
- [ ] Timeout settings đủ lớn (60+ seconds)

---

## 🎯 MOST LIKELY FIX

**90% chance issue là GEMINI_API_KEY:**

```bash
# 1. Stop all
docker compose down

# 2. Create/edit .env
cat > .env << 'EOF'
GEMINI_API_KEY=AIzaSy...your_key_here

# Other vars
R2_ACCESS_KEY=your_r2_key
R2_SECRET_KEY=your_r2_secret
R2_ACCOUNT_ID=your_account_id
R2_BUCKET_NAME=your_bucket
ADMIN_TOKEN=supersecrettoken
EOF

# 3. Start
docker compose up -d

# 4. Test
curl -m 30 -X POST http://localhost:3000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"002","user_input":"xin chào"}'
```

---

## 📞 Next Steps

1. **Chạy Quick Test** (commands trên)
2. **Share kết quả** của:
   - `docker compose exec conversation-service env | grep GEMINI`
   - `docker compose logs conversation-service --tail=30`
3. Tôi sẽ provide exact fix based on output!

---

**TL;DR:** 
- Check GEMINI_API_KEY first
- View logs while sending request
- Test với timeout lớn hơn
- Có thể cần mock response nếu không có API key
