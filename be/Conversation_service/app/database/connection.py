from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy_utils import database_exists, create_database
from app.core.config import settings

# -------------------------------------------------
# 1️⃣ Chuỗi kết nối đến PostgreSQL
# -------------------------------------------------
DATABASE_URL = (
    f"postgresql://{settings.POSTGRES_USER}:{settings.POSTGRES_PASSWORD}"
    f"@{settings.POSTGRES_HOST}:{settings.POSTGRES_PORT}/{settings.POSTGRES_DB}"
)

# -------------------------------------------------
# 2️⃣ Tạo database nếu chưa tồn tại
# -------------------------------------------------
try:
    if not database_exists(DATABASE_URL):
        create_database(DATABASE_URL)
        print(f"✅ Database '{settings.POSTGRES_DB}' created successfully!")
    else:
        print(f"⚙️ Database '{settings.POSTGRES_DB}' already exists.")
except Exception as e:
    print(f"❌ Error creating database: {e}")
    raise

# -------------------------------------------------
# 3️⃣ Tạo engine, session và Base
# -------------------------------------------------
engine = create_engine(DATABASE_URL, echo=False)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# -------------------------------------------------
# 4️⃣ Dependency: Lấy session cho FastAPI hoặc script
# -------------------------------------------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
