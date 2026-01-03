import psycopg2
from psycopg2 import sql

# Kết nối đến PostgreSQL (tới database mặc định 'postgres')
try:
    connection = psycopg2.connect(
        host="localhost",       # địa chỉ máy chủ PostgreSQL
        user="postgres",        # tên tài khoản
        password="Vannhucu123@",  # mật khẩu
        database="postgres",    # database mặc định để kết nối trước khi tạo DB mới
        port=5432               # cổng mặc định của PostgreSQL
    )

    # Cho phép chạy lệnh SQL
    connection.autocommit = True
    cursor = connection.cursor()

    # Tạo database tên 'test'
    db_name = "test"
    cursor.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(db_name)))

    print(f"✅ Database '{db_name}' created successfully!")

except psycopg2.Error as e:
    print("❌ Error:", e)

finally:
    if connection:
        cursor.close()
        connection.close()
        print("🔌 PostgreSQL connection closed.")
