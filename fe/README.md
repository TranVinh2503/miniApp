# FE

## Overview

Frontend (Vite + React + TypeScript + Tailwind) cho mini app Chatbot và AI Photo Editor (mobile-first).

## Tech Stack

- React 18, TypeScript
- Vite
- React Router
- TailwindCSS

## Requirements

- Node.js >= 18
- PNPM/NPM/Yarn (bất kỳ)

## Environment

Tạo file `.env` ở thư mục gốc:

```
VITE_API_BASE_URL=https://<host-or-ngrok>
```

- Nếu để trống, FE sẽ gọi trực tiếp các path `/api/...` (dùng proxy/server cùng domain).
- Khi dùng ngrok, BE thường thêm header: `ngrok-skip-browser-warning: true` (đã được FE tự set).

## Development

Chạy dev server:

```
npm install
npm run dev
```

Build production:

```
npm run build
npm run preview
```

Gợi ý cấu hình cổng Vite (nếu cần):

```
vite --port 5173
```

## Chính các route

- `/` Chat chính
- `/aiPhotoEditor` Chọn danh mục, xem hướng dẫn, chọn 1 sản phẩm (grid 2 cột). Khi chọn xong hiển thị nút **Tiếp tục** (sticky bottom).
- `/aiPhotoEditor/upload?productId=<id>` Upload 1 ảnh (≤ 5MB), tạo ảnh và xem kết quả.

## AI Photo Editor – Luồng hoạt động

1) Chọn danh mục và sản phẩm tại `AiPhotoEditorPage` (`src/pages/AiPhotoEditorPage.tsx`).

2) Nhấn **Tiếp tục** để đi tới trang upload `AiPhotoUploadPage` (`src/pages/AiPhotoUploadPage.tsx`).

3) Upload ảnh (kéo-thả hoặc chọn file). Điều kiện:

- Chỉ 1 ảnh, size ≤ 5MB
- Hỗ trợ MIME: `image/*`

4) Tạo ảnh theo mô hình job-based (tránh timeout dài):

- FE tạo job bằng multipart: `productId` + `file` (hoặc `baseImageBase64` + `baseImageMime`).
- FE poll trạng thái job mỗi 2s cho tới `done|error`.
- Khi `done`, FE hiển thị ảnh kết quả và cung cấp nút **Lưu ảnh**.

## API Contracts (BE)

Tất cả path đều relative với `VITE_API_BASE_URL` (nếu có) hoặc domain hiện tại.

- GET `/api/v1/aiPhoto/categories?q=&limit=&cursor=`
- GET `/api/v1/aiPhoto/products/by-category/{categoryId}?limit=&cursor=`

Tạo job (multipart):

```
POST /api/v1/aiPhoto/generate
FormData fields:
- productId: string (bắt buộc)
- file: File (ưu tiên) hoặc
- baseImageBase64: string (không gồm tiền tố data:) + baseImageMime: string

Response: { "jobId": string }
```

Poll trạng thái job:

```
GET /api/v1/aiPhoto/generate/jobs/{jobId}
Response:
{
  id: string,
  status: "pending" | "processing" | "done" | "error",
  error: string | null,
  result?: {
    instruction: string,
    promptComposed: string,
    imageBase64: string,
    mimeType: string
  },
  createdAt: number,
  updatedAt: number
}
```

## Code structure (rút gọn)

- `src/pages/AiPhotoEditorPage.tsx` UI chọn danh mục/sản phẩm.
- `src/pages/AiPhotoUploadPage.tsx` UI upload ảnh, tạo job và poll kết quả, hiển thị ảnh kết quả.
- `src/services/aiPhotoService.ts` Gọi API: categories, products, tạo job, lấy job.
- `src/types/aiPhoto.ts` Khai báo types cho categories, products, generate (job-based).

## Ghi chú phát triển

- Trang upload có overlay loading và sticky action bar.
- Nút “Chọn lại” reset input và mở lại picker, hỗ trợ chọn lại cùng file.
- Nếu backend chặn request dài, dùng job-based như trên để tránh timeout proxy.

## Docker Deploy (Nginx)

- Multi-stage Dockerfile đã có sẵn tại `Dockerfile`.
- Nginx config SPA fallback tại `nginx.conf`.
- Docker Compose tại `docker-compose.yml` (xuất cổng `8081:80`).
- `.dockerignore` đã tối ưu context.

Chạy bằng Docker trực tiếp:

```
docker build -t miniapp-fe:latest .
docker run --rm -p 8081:80 miniapp-fe:latest
```

Chạy bằng Docker Compose:

```
docker compose up --build -d
# Truy cập: http://localhost:8081
```

Dừng dịch vụ:

```
docker compose down
```

Ghi chú:

- Build sẽ tạo static ở `dist/` và serve qua Nginx.
- Nếu cần đổi cổng public, chỉnh `docker-compose.yml` mục `ports` (ví dụ `3000:80`).

