import psycopg2
from psycopg2 import sql
from app.core.config import settings

def init_database():
    # Kết nối đến PostgreSQL (tới database mặc định 'postgres')
    try:
        connection = psycopg2.connect(
            host=settings.POSTGRES_HOST,
            user=settings.POSTGRES_USER,
            password=settings.POSTGRES_PASSWORD,
            database="postgres",  # Kết nối tới database mặc định
            port=settings.POSTGRES_PORT
        )

        connection.autocommit = True
        cursor = connection.cursor()

        # Tạo database nếu chưa tồn tại
        db_name = settings.POSTGRES_DB
        cursor.execute("SELECT 1 FROM pg_database WHERE datname = %s", (db_name,))
        exists = cursor.fetchone()

        if not exists:
            cursor.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(db_name)))
            print(f"✅ Database '{db_name}' created successfully!")
        else:
            print(f"⚙️ Database '{db_name}' already exists.")

        # Đóng kết nối tới database mặc định
        cursor.close()
        connection.close()

        # Kết nối tới database mới tạo
        connection = psycopg2.connect(
            host=settings.POSTGRES_HOST,
            user=settings.POSTGRES_USER,
            password=settings.POSTGRES_PASSWORD,
            database=db_name,
            port=settings.POSTGRES_PORT
        )

        connection.autocommit = True
        cursor = connection.cursor()

        # Tạo các bảng
        create_tables_sql = """
        -- Users table
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(50) DEFAULT 'user',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        -- Brand profiles table
        CREATE TABLE IF NOT EXISTS brand_profiles (
            id SERIAL PRIMARY KEY,
            session_id VARCHAR(255),
            dealer_id VARCHAR(255),
            brand_name_full VARCHAR(255),
            phone_number VARCHAR(50),
            business_model TEXT,
            slogan TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            location JSONB,
            main_services JSONB,
            product_portfolio JSONB,
            target_customers JSONB,
            competitive_advantage JSONB,
            core_values JSONB,
            future_vision JSONB,
            logo_style JSONB,
            main_color JSONB,
            revenue JSONB,
            logo_shape JSONB
        );

        -- Chatbot prompts table
        CREATE TABLE IF NOT EXISTS chatbot_prompts (
            id SERIAL PRIMARY KEY,
            prompt_text TEXT NOT NULL,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            is_default BOOLEAN DEFAULT FALSE,
            reset_at TIMESTAMP WITH TIME ZONE
        );

        -- Logo emblems table
        CREATE TABLE IF NOT EXISTS logo_emblems (
            id SERIAL PRIMARY KEY,
            category VARCHAR(255),
            variant JSONB
        );
        """

        cursor.execute(create_tables_sql)
        print("✅ PostgreSQL tables created successfully!")

        # Kiểm tra bảng đã tồn tại
        cursor.execute("""
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            ORDER BY table_name;
        """)
        tables = cursor.fetchall()
        table_names = [table[0] for table in tables]
        print(f"📋 Existing tables: {table_names}")

        print("🎉 PostgreSQL setup hoàn tất.")

    except psycopg2.Error as e:
        print(f"❌ Error: {e}")
        raise
    finally:
        if 'connection' in locals():
            connection.close()
            print("🔌 PostgreSQL connection closed.")

if __name__ == "__main__":
    init_database()
