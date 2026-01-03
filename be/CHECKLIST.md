# ✅ Docker Compose - Checklist Hoàn Thành

## Vấn đề ban đầu
- ❌ Port 8000 conflict: "Bind for 0.0.0.0:8000 failed: port is already allocated"
- ❌ Duplicate services: `conversation-service` và `conversation-service-fastapi`
- ❌ Warning: `version` field obsolete
- ❌ Conversation_service có docker-compose riêng, không tích hợp

## Đã sửa
- ✅ Xóa service duplicate `conversation-service-fastapi`
- ✅ Merge vào 1 service duy nhất: `conversation-service`
- ✅ Xóa `version: "3.9"` (obsolete)
- ✅ Thêm volume mount cho development: `./Conversation_service:/app`
- ✅ Thêm container_name rõ ràng: `conversation-service`
- ✅ Verify Dockerfile bind 0.0.0.0:8000 ✓
- ✅ Verify health endpoint `/health` exists ✓
- ✅ Deprecated `Conversation_service/docker-compose.yml`
- ✅ Update README với quick start
- ✅ Tạo helper scripts: `validate-docker.sh`, `start-all.sh`
- ✅ Tạo guide chi tiết: `DOCKER_GUIDE.md`

## File Structure hiện tại

```
be/
├── docker-compose.yml          ← MAIN (cleaned, no duplicates)
├── README.md                   ← Updated with quick start
├── DOCKER_GUIDE.md            ← Chi tiết đầy đủ
├── validate-docker.sh         ← Script kiểm tra config
├── start-all.sh               ← Script tự động build/run/test
│
├── Conversation_service/
│   ├── docker-compose.yml     ← DEPRECATED (marked)
│   ├── Dockerfile             ← OK (bind 0.0.0.0:8000)
│   └── app/
│       └── main.py            ← Has /health endpoint
│
├── aiPhotoEditor/
├── api-gateway/
├── assetsJob/
└── ...
```

## Services trong docker-compose.yml

| Service | Port | Status |
|---------|------|--------|
| ai-photo-editor-db | 5432 | ✅ |
| ai-photo-editor | 3001 | ✅ |
| mongo | 27017 | ✅ |
| assets-job-seed | - | ✅ (one-time) |
| assets-job | 5001→5000 | ✅ |
| **conversation-service** | **8000** | ✅ **FIXED** |
| api-gateway | 3000 | ✅ |

## Network Flow

```
User Request
    ↓
[API Gateway :3000]
    ↓ proxy /api/v1/logo/chat
[Conversation Service :8000]
    ↓ uses
[MongoDB :27017]
```

Environment: `CONVERSATION_URL=http://conversation-service:8000`

## Commands để chạy

### Option 1: Tự động (Khuyến nghị)
```bash
./start-all.sh
```

Sẽ tự động:
1. Validate config
2. Cleanup old containers
3. Build images
4. Start services
5. Wait for health
6. Test endpoints
7. Show summary

### Option 2: Thủ công
```bash
# Step 1: Validate
./validate-docker.sh

# Step 2: Cleanup
docker compose down

# Step 3: Build
docker compose build

# Step 4: Start
docker compose up -d

# Step 5: Check
docker compose ps
docker compose logs -f api-gateway
docker compose logs -f conversation-service
```

### Test API
```bash
curl -X POST http://localhost:3000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"002","user_input":"xin chào"}'
```

## Environment Variables Required

Create `.env` in root:
```bash
GEMINI_API_KEY=your_key
R2_ACCESS_KEY=your_key
R2_SECRET_KEY=your_key
R2_ACCOUNT_ID=your_id
R2_BUCKET_NAME=your_bucket
```

## Expected Result

After running `./start-all.sh`:

```
✓ conversation-service is running (healthy)
✓ api-gateway is running (healthy)
✓ mongo is running
✓ ai-photo-editor is running
✓ assets-job is running (healthy)

HTTP Status: 200
✓ Success!
```

## Troubleshooting

### Nếu vẫn port conflict
```bash
# Check what's using port 8000
lsof -i :8000

# Kill if needed
kill -9 <PID>

# Or use different port in docker-compose.yml
ports:
  - "8001:8000"  # host:container
```

### Nếu service không start
```bash
# Xem logs chi tiết
docker compose logs conversation-service

# Exec vào container
docker compose exec conversation-service sh

# Check healthcheck
docker compose exec conversation-service curl http://localhost:8000/health
```

### Nếu build fail
```bash
# Clean rebuild
docker compose down
docker compose build --no-cache
docker compose up -d
```

## Next Steps

1. ✅ Run `./start-all.sh`
2. ✅ Verify all services are healthy
3. ✅ Test POST endpoint
4. ✅ Check logs if any issues

## Summary

**Before:**
- ❌ 2 conversation services (port conflict)
- ❌ Separate docker-compose files
- ❌ Obsolete version field
- ❌ Manual steps, no automation

**After:**
- ✅ 1 unified conversation service
- ✅ Single root docker-compose.yml
- ✅ Clean config (no warnings)
- ✅ Automated scripts (validate, start, test)
- ✅ Complete documentation

**Status: READY TO RUN** 🚀
