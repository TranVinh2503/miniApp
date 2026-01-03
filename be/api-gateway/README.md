# API Gateway (Skeleton)

Gateway mẫu để proxy tới các microservices nội bộ. Mục tiêu: dễ mở rộng, áp policy auth/rate-limit, và định tuyến tới `aiPhotoEditor`.

> Lưu ý: Gateway chịu trách nhiệm xác thực/ủy quyền. Các service nội bộ (ví dụ `aiPhotoEditor`) không nên được FE gọi trực tiếp.

## Kiến trúc
- `src/server.ts`: khởi động Express, middleware chung (helmet, cors, morgan, rate limit), health endpoints.
- `src/config/env.ts`: cấu hình từ `.env`.
- `src/middleware/auth.ts`: xác thực JWT qua JWKS (JOSE). Nếu không cấu hình JWKS, middleware bypass (dev/template mode).
- `src/routes/aiPhotoEditor.ts`: proxy routes tới service `aiPhotoEditor` theo policy public/protected.

## Thiết lập
```bash
cd api-gateway
cp .env.example .env
# chỉnh PORT và AIPHOTOEDITOR_URL nếu cần
npm install
npm run dev
# http://localhost:3000
```

### Env
```env
PORT=3000
AIPHOTOEDITOR_URL=http://localhost:3001
JWKS_URI=
JWT_ISSUER=
JWT_AUDIENCE=
CORS_ORIGINS=*
```
- Nếu đặt `JWKS_URI`, Gateway sẽ yêu cầu Bearer token cho các endpoint protected.
- Nếu để trống, middleware auth bypass (chỉ dùng dev/demo).

## Policy định tuyến (aiPhotoEditor)
- **Public (NO_AUTH)**
  - `GET /api/v1/aiPhoto/categories`
  - `GET /api/v1/aiPhoto/products/by-category/:categoryId`
  - `POST /api/v1/aiPhoto/generate`
- **Protected (AUTH_REQUIRED)**
  - Tất cả route khác dưới `/api/v1/aiPhoto/*` (ví dụ CRUD `categories`, CRUD `products`, `analysis`...)

## Mở rộng sang service khác
- Tạo file tương tự `src/routes/aiPhotoEditor.ts` (ví dụ `src/routes/orderService.ts`).
- Mount trong `src/server.ts` (truyền `authMiddleware`).
- Điều chỉnh policy public/protected theo yêu cầu.

### Hướng dẫn nhanh: thêm một service mới
1) Tạo route proxy mới, ví dụ: `src/routes/orderService.ts`
```ts
import type { Express, Request, Response, NextFunction } from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'

export function mountOrderService(app: Express, authMw: (req: Request, res: Response, next: NextFunction) => void) {
  const target = process.env.ORDER_SERVICE_URL || 'http://localhost:4001'
  const proxy = createProxyMiddleware({ target, changeOrigin: true })

  // Public endpoints (NO_AUTH)
  app.use((req, res, next) => {
    if (req.method === 'GET' && req.path.startsWith('/api/v1/order/public')) return proxy(req, res, next)
    return next()
  })

  // Protected endpoints (AUTH_REQUIRED)
  app.use('/api/v1/order', (req, res, next) => {
    if (req.path.startsWith('/public') && req.method === 'GET') return next() // đã xử lý ở block public
    return authMw(req, res, (err?: unknown) => (err ? next(err) : proxy(req, res, next)))
  })
}
```

2) Mount vào `src/server.ts`
```ts
import { mountOrderService } from './routes/orderService.js'
// ...
mountOrderService(app, authMiddleware)
```

3) Thêm biến môi trường (nếu cần) vào `.env.example` và `.env`.

4) Quy ước phân loại endpoint
- Public (NO_AUTH): chỉ những API thật sự cần công khai cho FE mà không cần đăng nhập.
- Protected (AUTH_REQUIRED): đa số API business. Khi bật `JWKS_URI`, `authMiddleware` sẽ verify JWT.

### Thêm endpoint cho service đã có
- Với `aiPhotoEditor`, cập nhật file `src/routes/aiPhotoEditor.ts`:
  - Thêm vào block Public nếu endpoint không yêu cầu auth (vd GET list đơn giản):
  ```ts
  if (p === '/api/v1/aiPhoto/new-public' && req.method === 'GET') return mkProxy(req, res, next)
  ```
  - Nếu endpoint cần auth, không cần đổi code—mọi route còn lại dưới `/api/v1/aiPhoto` sẽ mặc định qua `authMiddleware` trước khi proxy.

### Ghi chú Auth
- Dev/local: để trống `JWKS_URI` → middleware bypass (dễ thử nghiệm).
- Prod/staging: đặt `JWKS_URI` (+ `JWT_ISSUER`, `JWT_AUDIENCE`) → `authMiddleware` bắt buộc Bearer token cho các route protected.

### Best practices
- Đặt rate limit phù hợp ở `src/server.ts` (mặc định 120 req/min).
- Giữ danh sách Public endpoints ngắn, rõ ràng, và review định kỳ.
- Forward `x-correlation-id` để theo dõi end-to-end (đã bật trong `aiPhotoEditor` route).
- Mỗi service một file route riêng, tránh “god file”.

## Health endpoints
- `GET /health/live`
- `GET /health/ready`

## Ghi chú
- Log: `morgan('dev')` cho dev; có thể thêm `pino` nếu cần JSON logs.
- Rate limit: `120 req/min` mặc định (config ở `server.ts`).
- Header `x-correlation-id` sẽ được forward sang upstream để trace end-to-end.
