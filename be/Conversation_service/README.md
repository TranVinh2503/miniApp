# Conversation Service

Dịch vụ trò chuyện AI hỗ trợ xây dựng thương hiệu cho doanh nghiệp nhỏ ở Việt Nam, sử dụng FastAPI và PostgreSQL.

## Tính năng

- 🤖 Chatbot AI hỗ trợ xây dựng hồ sơ thương hiệu
- 🎨 Gợi ý logo và slogan tự động
- 📊 Lưu trữ hồ sơ thương hiệu trong PostgreSQL
- 🔧 Quản lý prompt chatbot
- 🐳 Hỗ trợ Docker deployment

## Cấu trúc dự án

```
Conversation_service/
├── app/
│   ├── api/v1/
│   │   ├── prompt_router.py      # API quản lý prompt
│   │   ├── report_router.py      # API báo cáo
│   │   └── assets_router.py      # API quản lý assets
│   ├── core/
│   │   ├── config.py             # Cấu hình ứng dụng
│   │   ├── llm.py                # Cấu hình LLM (Gemini)
│   │   └── security.py           # JWT authentication
│   ├── database/
│   │   ├── connection.py         # Kết nối database
│   │   ├── models.py             # SQLAlchemy models
│   │   ├── crud.py               # Database operations
│   │   ├── setup.py              # Khởi tạo database
│   │   └── seed_db.py            # Seed dữ liệu mẫu
│   ├── models/
│   │   └── chat_models.py        # Pydantic models
│   └── services/
│       ├── chatbot_service.py    # Logic chatbot
│       └── logo_service.py       # Logic tạo logo
├── requirements.txt              # Python dependencies
├── Dockerfile                    # Docker configuration
├── docker-compose.yml            # Docker Compose (nếu có)
└── README.md                     # Documentation
```

## Cài đặt và Chạy

### 1. Chuẩn bị môi trường

```bash
# Clone repository
git clone <repository-url>
cd Conversation_service

# Tạo virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
# hoặc venv\Scripts\activate  # Windows
```

### 2. Cài đặt dependencies

```bash
pip install -r requirements.txt
```

### 3. Thiết lập biến môi trường

Tạo file `.env` trong thư mục gốc:

```env
# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=your_db_user
POSTGRES_PASSWORD=your_db_password
POSTGRES_DB=brand_assistant

# API Keys
GEMINI_API_KEY=your_gemini_api_key

# Cloudflare R2 (tùy chọn)
R2_ACCESS_KEY=your_r2_access_key
R2_SECRET_KEY=your_r2_secret_key
R2_ACCOUNT_ID=your_r2_account_id
R2_BUCKET_NAME=your_r2_bucket_name

# JWT (tùy chọn)
JWT_SECRET=your_jwt_secret
```

### 4. Thiết lập Database

```bash
# Khởi tạo database và tables
python app/database/setup.py

# Seed dữ liệu mẫu (tùy chọn)
python app/database/seed_db.py
```

### 5. Chạy ứng dụng

```bash
# Development mode
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Production mode
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Docker Deployment

### Sử dụng Docker Compose

1. Tạo file `docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: your_db_user
      POSTGRES_PASSWORD: your_db_password
      POSTGRES_DB: brand_assistant
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  conversation-service:
    build: .
    ports:
      - "8000:8000"
    environment:
      - POSTGRES_HOST=postgres
      - POSTGRES_PORT=5432
      - POSTGRES_USER=your_db_user
      - POSTGRES_PASSWORD=your_db_password
      - POSTGRES_DB=brand_assistant
      - GEMINI_API_KEY=your_gemini_api_key
    depends_on:
      - postgres

volumes:
  postgres_data:
```

2. Chạy services:

```bash
# Build và chạy
docker-compose up -d

# Xem logs
docker-compose logs -f conversation-service

# Dừng services
docker-compose down
```

### Chỉ sử dụng Docker

```bash
# Build image
docker build -t conversation-service .

# Chạy container
docker run -p 8000:8000 \
  -e POSTGRES_HOST=your_postgres_host \
  -e POSTGRES_USER=your_db_user \
  -e POSTGRES_PASSWORD=your_db_password \
  -e GEMINI_API_KEY=your_gemini_api_key \
  conversation-service
```

## API Endpoints

### Chatbot APIs
- `POST /api/v1/chat/start` - Bắt đầu phiên chat
- `POST /api/v1/chat/continue` - Tiếp tục cuộc trò chuyện
- `POST /api/v1/chat/finalize` - Hoàn tất và lưu hồ sơ thương hiệu

### Prompt Management
- `GET /api/v1/chat/logo/promptSettings` - Lấy prompt hiện tại
- `POST /api/v1/chat/logo/promptSettings` - Cập nhật prompt
- `GET /api/v1/chat/logo/promptReset` - Reset về prompt mặc định

### Report APIs
- `GET /api/v1/reports/brand-profiles` - Lấy danh sách hồ sơ thương hiệu
- `GET /api/v1/reports/brand-profiles/{session_id}` - Lấy chi tiết hồ sơ

## Database Schema

### brand_profiles
Lưu trữ hồ sơ thương hiệu với các trường:
- session_id, dealer_id, brand_name_full
- location (JSONB), main_services (JSONB)
- product_portfolio (JSONB), target_customers (JSONB)
- competitive_advantage (JSONB), core_values (JSONB)
- logo_style (JSONB), main_color (JSONB), logo_shape (JSONB)

### chatbot_prompts
Lưu trữ các prompt cho chatbot:
- prompt_text, is_default, updated_at

### logo_emblems
Lưu trữ các biểu tượng logo theo category:
- category, variant (JSONB)

## Testing

```bash
# Test API endpoints
python test_prompt_api.py

# Test database connection
python app/database/connection_test.py
```

## Development

### Thêm API endpoint mới

1. Tạo router trong `app/api/v1/`
2. Import vào `app/main.py`
3. Thêm vào FastAPI app

### Thêm database model

1. Cập nhật `app/database/models.py`
2. Chạy migration hoặc cập nhật `setup.py`
3. Thêm CRUD functions trong `app/database/crud.py`

## Troubleshooting

### Database Connection Issues
```bash
# Kiểm tra PostgreSQL đang chạy
sudo systemctl status postgresql

# Test connection
python app/database/connection_test.py
```

### Environment Variables
```bash
# Kiểm tra biến môi trường
python -c "from app.core.config import settings; print(settings.POSTGRES_HOST)"
```

### Docker Issues
```bash
# Xem logs container
docker logs <container_id>

# Vào container để debug
docker exec -it <container_id> /bin/bash
```

## Contributing

1. Fork repository
2. Tạo feature branch
3. Commit changes
4. Push và tạo Pull Request

## License

[Thêm thông tin license nếu có]
