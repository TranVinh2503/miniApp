# ADG MiniApp Admin FE (Vite + React + TS)

 Quản trị ADG MiniApp Admin, tích hợp Ant Design, bảo vệ route theo token và các tính năng:
 - Báo cáo Hồ sơ Đại lý (`BrandProfileReport`)
 - Cài đặt kịch bản AI Logo/Slogan
 - Quản lý Mẫu Logo (upload, khai báo biến thể)

 ## Yêu cầu
 - Node.js >= 18
 - npm >= 9

 ## Cài đặt
 ```bash
 mkdir /var/www/miniapp-admin
 cd /var/www/miniapp-admin
 git clone <repository-url> .
 npm install
 npm run build
 ```

 ## ENV
 Tạo file `.env.development` (dev) và/hoặc `.env.production` (prod):
 ```env
 VITE_BASE_URL="http://localhost:3000"   # để trống trong dev nếu muốn dùng mock
 VITE_APP_NAME="ADG MiniApp Admin Portal"
 ```

 - Khi `VITE_BASE_URL` trống: một số API dùng mock (ví dụ báo cáo) và uploader trả về `blob:` URL để preview.
 - Khi có `VITE_BASE_URL`: mọi API gọi tới `<BASE>/api/v1/...` kèm `Authorization: Bearer <token>` từ `localStorage`.

 ## Chạy dev
 ```bash
 npm run dev
 # Mặc định: http://localhost:5173
 ```

 Đăng nhập dev bypass: user/pass `Trillion$` để vào nhanh (ghi `access_token` giả vào localStorage).

 ## Build
 ```bash
 npm run build
 npm run preview    # test bản build local
 ```

 Kết quả build ở thư mục `dist/`.

 ## Deploy
 ### Netlify
 - Build command: `npm run build`
 - Publish directory: `dist`
 - Environment variables: cấu hình `VITE_BASE_URL`, `VITE_APP_NAME`

 ### Vercel
 - Framework: Vite
 - Build Command: `npm run build`
 - Output: `dist`
 - Env: `VITE_BASE_URL`, `VITE_APP_NAME`

 ### Static hosting (Nginx/Apache/S3)
 - Upload toàn bộ `dist/`
 - Nginx mẫu:
 ```nginx
 server {
  listen 80;
  server_name your-domain.com;

  root /var/www/miniapp-admin/dist;
  index index.html;

  # phục vụ file tĩnh với cache
  location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?)$ {
    try_files $uri =404;
    access_log off;
    add_header Cache-Control "public, max-age=31536000, immutable";
  }

  # SPA fallback
  location / {
    try_files $uri /index.html;
  }

  # Proxy API (nếu FE và API cùng domain)
  location /api/ {
    proxy_pass https://api.your-domain.com;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }
}
 ```

 ## Docker (đổi Base URL runtime không cần rebuild)

- **Cơ chế**: Ứng dụng đọc `window.__APP_CONFIG__` từ file `/config.js` được sinh khi container khởi động.
- **File liên quan**:
  - `index.html`: load `<script src="/config.js"></script>` trước `main.tsx`.
  - `src/config/env.ts`: ưu tiên `window.__APP_CONFIG__.BASE_URL`, fallback `VITE_BASE_URL`.
  - `public/config.js`: cấu hình mặc định khi dev serve.
  - `nginx.conf`: cấu hình SPA + tắt cache cho `config.js`.
  - `docker-entrypoint.sh`: sinh `/usr/share/nginx/html/config.js` từ biến môi trường `API_BASE_URL`.
  - `Dockerfile`: multi-stage (Node build → Nginx serve).

### Build image
```bash
docker build -t miniapp-admin:latest .
```

### Run container với Base URL tùy biến
```bash
docker run --rm -p 8080:80 \
  -e API_BASE_URL="https://api.your-domain.com" \
  miniapp-admin:latest
# Mở http://localhost:8080
```

### Đổi Base URL mà không cần rebuild
- Dừng container cũ, chạy lại với giá trị `API_BASE_URL` mới.
- Entrypoint sẽ sinh `config.js` mới mỗi lần start.

### Lưu ý
- Dev mode (`npm run dev`) vẫn dùng `public/config.js` và/hoặc `.env` (`VITE_BASE_URL`).
- Nếu muốn test cơ chế runtime trong dev, có thể sửa tạm `public/config.js`.

 ## Scripts
 - `npm run dev`: chạy dev server
 - `npm run build`: build production
 - `npm run preview`: xem thử bản build

 ## Cấu trúc chính
 - `src/layouts/DashboardLayout.tsx`: layout + sidebar fixed, nhóm CÀI ĐẶT ở cuối
 - `src/pages/BrandProfileReport.tsx`: bảng báo cáo, tìm kiếm theo `dealer_id`
 - `src/pages/settings/AiLogoSloganScenario.tsx`: textarea prompt, lưu/reset qua API
 - `src/pages/settings/LogoTemplateManager.tsx`: thêm mẫu logo, upload biến thể, preview
 - `src/services/logoUploader.ts`: service upload file `POST /api/v1/assets/upload`
 - `src/api/*`: API clients (`auth`, `report`, `chat`, `logoTemplates`)

 ## Lưu ý bảo mật
 - Không commit token/ENV nhạy cảm.
 - Token lưu ở `localStorage` để tiện demo; cân nhắc `httpOnly cookie` trong môi trường thật.
