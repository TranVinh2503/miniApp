# Docker Deployment - Cleaned & Fixed

## Vấn đề đã sửa
✅ Xóa `version: "3.9"` (obsolete warning)
✅ Loại bỏ service trùng lặp `conversation-service-fastapi`
✅ Chỉ giữ lại 1 service `conversation-service` duy nhất bind port 8000
✅ Thêm volume mount `./Conversation_service:/app` cho development
✅ Thêm container_name rõ ràng: `conversation-service`
✅ Kiểm tra Dockerfile đã bind 0.0.0.0:8000 ✓
✅ Kiểm tra healthcheck endpoint `/health` tồn tại ✓

## Cấu trúc Services hiện tại
```
1. ai-photo-editor-db    → PostgreSQL (port 5432)
2. ai-photo-editor       → Node.js service (port 3001)
3. mongo                 → MongoDB (port 27017)
4. assets-job-seed       → One-time seeder
5. assets-job            → Node.js service (port 5001)
6. conversation-service  → FastAPI (port 8000) ← ĐÃ SỬA
7. api-gateway           → Gateway (port 3000)
```

## Commands để chạy (Copy & Paste)

### Bước 1: Cleanup containers cũ
```bash
cd /Users/phammtuan/Downloads/be

# Dừng và xóa tất cả containers cũ
docker compose down

# Xóa containers dangling (tùy chọn)
docker container prune -f
```

### Bước 2: Build lại tất cả images
```bash
# Build với progress output chi tiết
docker compose build --no-cache

# Hoặc build nhanh hơn (dùng cache nếu có)
docker compose build
```

### Bước 3: Start tất cả services
```bash
# Chạy ở background
docker compose up -d

# Hoặc xem logs realtime
docker compose up
```

### Bước 4: Kiểm tra status
```bash
# Xem danh sách containers
docker compose ps

# Kỳ vọng thấy:
# ✓ conversation-service    running (healthy)
# ✓ api-gateway             running (healthy) 
# ✓ ai-photo-editor         running
# ✓ assets-job              running (healthy)
# ✓ mongo                   running
# ✓ ai-photo-editor-db      running (healthy)
```

### Bước 5: Xem logs
```bash
# Tất cả services
docker compose logs -f

# Chỉ xem conversation-service
docker compose logs -f conversation-service

# Chỉ xem api-gateway
docker compose logs -f api-gateway
```

## Test API Endpoint

### Cách 1: Qua API Gateway (Khuyến nghị)
```bash
curl -v -X POST http://localhost:3000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{
    "userID": "002",
    "user_input": "xin chào"
  }'
```

### Cách 2: Direct tới Conversation Service (Debug)
```bash
curl -v -X POST http://localhost:8000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{
    "userID": "002",
    "user_input": "xin chào"
  }'
```

## Troubleshooting

### Nếu vẫn gặp "port is already allocated"
```bash
# Kiểm tra process nào đang dùng port 8000
lsof -i :8000

# Hoặc
netstat -an | grep 8000

# Kill process nếu cần
kill -9 <PID>
```

### Nếu service không healthy
```bash
# Xem logs chi tiết
docker compose logs conversation-service

# Exec vào container để debug
docker compose exec conversation-service sh

# Test healthcheck thủ công
docker compose exec conversation-service python -c "
import urllib.request
with urllib.request.urlopen('http://localhost:8000/health', timeout=2) as r:
    print(f'Status: {r.status}')
    print(f'Body: {r.read().decode()}')
"
```

### Nếu gateway không proxy được
```bash
# Kiểm tra env variables trong gateway
docker compose exec api-gateway env | grep CONVERSATION

# Kỳ vọng: CONVERSATION_URL=http://conversation-service:8000
```

## Environment Variables cần thiết

Tạo file `.env` ở root nếu chưa có:
```bash
# API Keys
GEMINI_API_KEY=your_gemini_api_key_here

# Cloudflare R2 (for Conversation service)
R2_ACCESS_KEY=your_r2_access_key
R2_SECRET_KEY=your_r2_secret_key
R2_ACCOUNT_ID=your_r2_account_id
R2_BUCKET_NAME=your_bucket_name

# Database (optional, có defaults)
APE_DB_USER=postgres
APE_DB_PASSWORD=postgres
APE_DB_NAME=ai_photo_editor

# Gateway (optional, có defaults)
GATEWAY_SHARED_SECRET=dev-secret
GATEWAY_ADMIN_USER=admin
GATEWAY_ADMIN_PASS=Admin@2025
CORS_ORIGINS=*

# Admin token cho conversation service
ADMIN_TOKEN=supersecrettoken
```

## Expected Response từ API

Khi gọi thành công, bạn sẽ nhận được response kiểu:
```json
{
  "response": "...",
  "session_id": "...",
  ...
}
```

Status code: `200 OK`

## Services Endpoints

- **API Gateway**: http://localhost:3000
  - Health: http://localhost:3000/health/live
  - Logo Chat: http://localhost:3000/api/v1/logo/chat
  
- **Conversation Service** (internal): http://localhost:8000
  - Health: http://localhost:8000/health
  
- **AI Photo Editor** (internal): http://localhost:3001

- **Assets Job** (internal): http://localhost:5001
  - Health: http://localhost:5001/health

- **PostgreSQL**: localhost:5432

- **MongoDB**: localhost:27017

## Clean & Rebuild từ đầu (nếu cần)

```bash
# Stop tất cả
docker compose down

# Xóa volumes (DỮ LIỆU SẼ MẤT!)
docker compose down -v

# Xóa tất cả images
docker compose down --rmi all

# Build lại từ đầu
docker compose build --no-cache

# Start
docker compose up -d
```

---

**Tóm tắt**: Docker compose đã được cleaned, removed duplicates, version obsolete warning fixed. Giờ chỉ cần chạy lệnh bên trên!
