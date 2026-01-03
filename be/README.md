# Hướng dẫn deploy bằng Docker (root)

## 🚀 Quick Start (Khuyến nghị)

Cách nhanh nhất để build và chạy tất cả services:

```bash
# Tự động: validate, build, start, test
./start-all.sh
```

Hoặc thủ công từng bước:

```bash
# 1. Validate cấu hình
./validate-docker.sh

# 2. Cleanup cũ
docker compose down

# 3. Build
docker compose build

# 4. Start
docker compose up -d

# 5. Kiểm tra
docker compose ps
docker compose logs -f
```

📖 Chi tiết đầy đủ: Xem [DOCKER_GUIDE.md](./DOCKER_GUIDE.md)

---

## Cấu trúc
- `aiPhotoEditor/` → service nội bộ
- `api-gateway/` → API Gateway
- `docker-compose.yml` → chạy cả cụm (Postgres + services)
- `.env.example` (root) → biến môi trường dùng chung cho compose

## Chuẩn bị .env (root)
Sao chép `.env.example` → `.env` và điền:
```env
GEMINI_API_KEY=your_key

# DB cho aiPhotoEditor (dedicated)
APE_DB_USER=postgres
APE_DB_PASSWORD=postgres
APE_DB_NAME=ai_photo_editor

# API Gateway (tùy chọn khi bật auth)
JWKS_URI=
JWT_ISSUER=
JWT_AUDIENCE=
CORS_ORIGINS=*
GATEWAY_SHARED_SECRET=dev-secret
```

## Build & Run
```bash
docker compose build
docker compose up -d

# Kiểm tra
docker compose ps
docker compose logs -f api-gateway
docker compose logs -f ai-photo-editor
```

## Endpoints
- Gateway: `http://localhost:3000`
- aiPhotoEditor (debug/internal): `http://localhost:3001`
- assetsJob (debug/internal): `http://localhost:5000`
- Postgres (aiPhotoEditor): `localhost:5432`
- MongoDB (assetsJob): `localhost:27017`
 - Conversation service (FastAPI): `http://localhost:8000`

## Test API via Gateway
To call the logo chat endpoint through the gateway (proxyed to internal services):

POST http://localhost:3000/api/v1/logo/chat

Body (JSON):
```
{
  "userID": "002",
  "user_input": "xin chào"
}
```

You can test with curl:
```bash
curl -X POST http://localhost:3000/api/v1/logo/chat \
  -H 'Content-Type: application/json' \
  -d '{"userID":"002","user_input":"xin chào"}'
```

## Thêm service mới + DB riêng (pattern)
1) Tạo DB container riêng (ví dụ `orders-db`) và volume `orders_db_data`.
2) Tạo service app (ví dụ `orders-service`) trỏ `DATABASE_URL` tới `orders-db`.
3) Dùng prefix biến riêng trong root `.env` (vd `ORD_DB_USER/PASSWORD/NAME`).
4) Thêm route proxy trong Gateway (file mới `api-gateway/src/routes/orders.ts`) và mount trong `api-gateway/src/server.ts`.

Ví dụ snippets trong `docker-compose.yml`:
```yaml
services:
  orders-db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: ${ORD_DB_USER:-orders}
      POSTGRES_PASSWORD: ${ORD_DB_PASSWORD:-orders}
      POSTGRES_DB: ${ORD_DB_NAME:-orders_db}
    volumes:
      - orders_db_data:/var/lib/postgresql/data

  orders-service:
    build: ./ordersService
    environment:
      DATABASE_URL: postgres://${ORD_DB_USER:-orders}:${ORD_DB_PASSWORD:-orders}@orders-db:5432/${ORD_DB_NAME:-orders_db}?schema=public
    depends_on:
      - orders-db
```
Và phần volumes:
```yaml
volumes:
  ai_photo_editor_db_data:
  orders_db_data:
```

## Lưu ý triển khai
- Secrets (GEMINI_API_KEY, DB password) nên quản lý qua secrets manager khi lên prod.
- Chỉ expose port DB khi cần local debug; prod nên giữ internal network.

## Prisma: Migration & Seed (Pattern áp dụng cho mọi service)

- **Hook migrate/seed trong Dockerfile (template chung)**
  - Dùng entrypoint script để dễ mở rộng:
  ```dockerfile
  # Dockerfile (service bất kỳ dùng Prisma)
  FROM node:20-alpine AS base
  WORKDIR /app
  
  FROM base AS deps
  COPY package.json package-lock.json* ./
  RUN npm ci --no-audit --no-fund
  
  FROM deps AS build
  COPY tsconfig.json ./
  COPY prisma ./prisma
  COPY src ./src
  RUN npx prisma generate && npm run build
  
  FROM base AS runner
  ENV NODE_ENV=production
  WORKDIR /app
  COPY --from=deps /app/node_modules ./node_modules
  COPY --from=build /app/dist ./dist
  COPY --from=build /app/prisma ./prisma
  COPY package.json ./
  COPY entrypoint.sh ./entrypoint.sh
  RUN chmod +x /app/entrypoint.sh
  CMD ["./entrypoint.sh"]
  ```
  - `entrypoint.sh` ví dụ (bật/tắt seed theo nhu cầu):
  ```sh
  #!/bin/sh
  set -e
  npx prisma migrate deploy
  # tuỳ chọn: npx prisma db seed
  exec node dist/server.js
  ```

- **Hook migrate/seed trong docker-compose (template nhanh)**
  - Nếu không dùng entrypoint, có thể dùng `command` trực tiếp:
  ```yaml
  services:
    some-service:
      build: ./someService
      environment:
        DATABASE_URL: ${SVC_DB_URL}
      command: sh -c "npx prisma migrate deploy && node dist/server.js"
  ```

- **Chạy thủ công trong container (mọi service)**
  ```bash
  docker compose exec <service_name> sh -lc "npx prisma migrate deploy"
  # tuỳ chọn seed
  docker compose exec <service_name> sh -lc "npx prisma db seed"
  ```
