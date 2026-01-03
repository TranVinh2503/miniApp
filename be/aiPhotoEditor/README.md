# aiPhotoEditor Service (REST API)

Service Node.js + TypeScript, PostgreSQL (Prisma), expose REST HTTP cho API Gateway. Base path: `/api/v1/aiPhoto`.

> Lưu ý: Các REST endpoints trong service này là nội bộ (internal), được API Gateway route tới. FE/Client không được gọi trực tiếp service này. FE chỉ tương tác với API Gateway.

## Kiến trúc tổng quan
- **app/http/**: Express server, middleware, routes (`category`, `product`).
- **domain/**: entities, repositories (interfaces), services (use cases).
- **infra/**: Prisma client + repos, config, logger.
- **app/functions/**: vẫn giữ dispatcher/registry nội bộ (không dùng ở REST), có thể tận dụng cho future use.

## Thiết lập môi trường
- Sao chép `.env.example` -> `.env`, cập nhật Postgres.
- Cài đặt & migrate:
```bash
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init_category_products
```
- Chạy dev:
```bash
npm run dev
# server: http://localhost:3001
```

## Base path
- Mọi endpoint đều dưới: `http://localhost:3001/api/v1/aiPhoto`

## Endpoints chính (nội bộ, gọi qua API Gateway)
- `POST /generate` → pipeline tự động phân tích ảnh, compose prompt, generate ảnh (không lưu ảnh)
- `GET /analysis/by-product/{productId}` → báo cáo danh sách bản ghi phân tích ảnh cho 1 sản phẩm
- `categories/*`, `products/*` → CRUD và listing phục vụ quản trị dữ liệu

## Category API

- **POST `/categories`**
  - Body:
  ```json
  { "name": "string", "prompt": "string" }
  ```
  - 201 Response:
  ```json
  { "id": "uuid", "name": "string", "prompt": "string", "createdAt": "ISO8601" }
  ```

- **PATCH `/categories/{id}`**
  - Body:
  ```json
  { "name": "string?", "prompt": "string?" }
  ```
  - 200 Response:
  ```json
  { "id": "uuid", "name": "string", "prompt": "string", "updatedAt": "ISO8601" }
  ```

- **DELETE `/categories/{id}`**
  - Rule: RESTRICT khi còn sản phẩm thuộc danh mục (409 `CATEGORY_HAS_PRODUCTS`).
  - 200 Response:
  ```json
  { "deleted": true }
  ```

- **GET `/categories`**
  - Query: `q?: string`, `limit?: number (<=100)`, `cursor?: string(uuid)`
  - 200 Response:
  ```json
  {
    "items": [ { "id": "uuid", "name": "string", "prompt": "string" } ],
    "nextCursor": "uuid?"
  }
  ```

## Product API

- **POST `/products`**
  - Body:
  ```json
  { "name": "string", "categoryId": "uuid", "imageUrl": "url" }
  ```
  - 201 Response:
  ```json
  { "id": "uuid", "name": "string", "categoryId": "uuid", "imageUrl": "url", "createdAt": "ISO8601" }
  ```

- **PATCH `/products/{id}`**
  - Body:
  ```json
  { "name": "string?", "categoryId": "uuid?", "imageUrl": "url?" }
  ```
  - 200 Response:
  ```json
  { "id": "uuid", "name": "string", "categoryId": "uuid", "imageUrl": "url", "updatedAt": "ISO8601" }
  ```

- **DELETE `/products/{id}`**
  - 200 Response:
  ```json
  { "deleted": true }
  ```

- **GET `/products/by-category/{categoryId}`**
  - Query: `limit?: number (<=100)`, `cursor?: string(uuid)`
  - 200 Response:
  ```json
  {
    "items": [ { "id": "uuid", "name": "string", "imageUrl": "url", "categoryId": "uuid" } ],
    "nextCursor": "uuid?"
  }
  ```

## Error schema
- 4xx/5xx JSON:
```json
{ "error": { "code": "STRING", "message": "STRING" }, "correlationId": "STRING" }
```
- Phổ biến:
  - `VALIDATION_ERROR` (400)
  - `NOT_FOUND` (404)
  - `CONFLICT` (409) – ví dụ `CATEGORY_HAS_PRODUCTS`
  - `INTERNAL_ERROR` (500)

## Observability & headers
- Header `x-correlation-id` sẽ được ghi vào log và trả về response để trace end-to-end.

## OpenAPI
- File: `api/openapi.yaml` mô tả các routes trên cho API Gateway import/sync.

## Auth policy (được xử lý tại API Gateway)
- **NO_AUTH (whitelist, public qua Gateway)**
  - `GET /api/v1/aiPhoto/categories`
  - `GET /api/v1/aiPhoto/products/by-category/{categoryId}`
  - `POST /api/v1/aiPhoto/generate`
- **AUTH_REQUIRED (các endpoint còn lại)**
  - `categories` (POST/PATCH/DELETE)
  - `products` (POST/PATCH/DELETE)
  - `analysis` (báo cáo)
  - `health` (tùy hạ tầng, thường keep internal only)

Lưu ý: Service nội bộ không tự xác thực. API Gateway bắt buộc áp policy trước khi forward.
