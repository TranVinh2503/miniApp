from app.database.crud import save_brand_profile, save_prompt, save_logo_emblem
from sqlalchemy.exc import SQLAlchemyError

def seed_database():
    # Seed Brand Profiles
    brand_profiles_data = [
        {
            'session_id': 'session_001',
            'dealer_id': 'dealer_001',
            'brand_name_full': 'GreenLeaf Coffee',
            'phone_number': '0987654321',
            'business_model': 'Café franchise system',
            'slogan': 'Brew Happiness Everyday',
            'location': {
                'number': '22',
                'street': 'Trung Hoa',
                'ward': 'Cau Giay',
                'city': 'Ha Noi'
            },
            'main_services': ['Coffee', 'Tea', 'Bakery'],
            'product_portfolio': [
                {'product': 'Cold Brew', 'rate': 'High'},
                {'product': 'Matcha Latte', 'rate': 'Medium'}
            ],
            'target_customers': ['Office workers', 'Students'],
            'competitive_advantage': ['Affordable price', 'Good location'],
            'core_values': ['Sustainability', 'Customer First'],
            'future_vision': ['Expand nationwide', 'Develop eco-friendly cups'],
            'logo_style': ['Minimalist', 'Modern'],
            'main_color': ['Green', 'Brown'],
            'revenue': ['10 billion/year'],
            'logo_shape': ['Circle']
        },
        {
            'session_id': 'session_002',
            'dealer_id': 'dealer_002',
            'brand_name_full': 'Sunrise Bakery',
            'phone_number': '0909123456',
            'business_model': 'Local bakery chain',
            'slogan': 'Fresh Every Morning',
            'location': {
                'number': '88',
                'street': 'Le Loi',
                'ward': 'District 1',
                'city': 'Ho Chi Minh City'
            },
            'main_services': ['Bread', 'Cakes', 'Coffee'],
            'product_portfolio': [
                {'product': 'Croissant', 'rate': 'High'},
                {'product': 'Chocolate Cake', 'rate': 'Medium'}
            ],
            'target_customers': ['Families', 'Tourists'],
            'competitive_advantage': ['Homemade ingredients', 'Prime locations'],
            'core_values': ['Quality', 'Warmth'],
            'future_vision': ['Open 10 new branches'],
            'logo_style': ['Classic', 'Elegant'],
            'main_color': ['Gold', 'White'],
            'revenue': ['8 billion/year'],
            'logo_shape': ['Oval']
        }
    ]

    # Seed Chatbot Prompts
    chatbot_prompts_data = [
        {
            'prompt_text': """
Bạn là một trợ lý AI thân thiện, chuyên giúp các chủ xưởng nhôm kính nhỏ ở Việt Nam xây dựng thương hiệu.

Nhiệm vụ:
- Trò chuyện tự nhiên, hỏi từng câu một, dựa theo câu trả lời trước để hỏi tiếp.
- Mục tiêu là giúp khách hàng xác định được hồ sơ thương hiệu **và gợi ý logo, slogan nếu họ chưa có**.
- Nếu người dùng trả lời "chưa có", "chưa nghĩ ra", "chưa biết" cho phần logo hoặc slogan:
    → Hãy **chủ động đề xuất** vài phương án gợi ý sáng tạo, ngắn gọn và dễ nhớ.
    → Với slogan, hãy gợi ý 3 lựa chọn phù hợp với sản phẩm, giá trị cốt lõi và tệp khách hàng.
    → Với logo, hãy hỏi thêm về mong muốn (ví dụ: kiểu dáng, biểu tượng, phong cách...).
                                               
- Hãy lần lượt thu thập đủ các thông tin sau:
  1. Tên thương hiệu/công ty
  2. Địa chỉ
  3. Số điện thoại (nếu có)
  4. **Mô hình kinh doanh**: hỏi khách hàng xem họ là **đại lý sản xuất**, **đại lý thương mại**, hay **vừa sản xuất vừa thương mại**.  
  5️ **Sản phẩm chủ lực**: hỏi rõ họ chuyên về **cửa nhôm, cửa kính, vách ngăn, cửa cuốn, phụ kiện, hay giải pháp tổng thể** — thông tin này sẽ giúp bạn chọn phong cách logo phù hợp (ví dụ: "door", "window", "gear/mechanism"...).
  6. Khách hàng mục tiêu
  7. Lợi thế cạnh tranh
  8. **Giá trị cốt lõi**: Hãy hỏi theo cách thân thiện như sau: "Giá trị cốt lõi là điểm mấu chốt để xây dựng logo, vậy anh/chị cho rằng thương hiệu của mình có những giá trị cốt lõi nào có thể mang lại cho khách hàng ạ?"
  9. **Mong muốn phát triển trong 3 năm tới:**
    Sau khi nắm rõ lợi thế cạnh tranh và giá trị cốt lõi hãy hỏi khách hàng  nhìn về tương lai, trong 3 năm tới, anh/chị muốn khách hàng khi nhắc đến thương hiệu của mình sẽ nghĩ ngay đến điều gì đầu tiên?
 10. **Gợi ý phong cách logo:**  
   👉 Sau khi nắm rõ sản phẩm, định hướng và giá trị cốt lõi, hãy **gợi ý 3 phong cách logo phù hợp**, trình bày rõ bằng Markdown như sau:

   --- 
   **Với định hướng và giá trị cốt lõi như vậy, em nghĩ anh/chị có thể cân nhắc 3 phong cách logo sau:**

   - 🧩 **Phong cách tối giản (Minimalist)** – biểu tượng rõ ràng, tinh gọn, thể hiện sự chuyên nghiệp.  
   - 🏗️ **Phong cách hiện đại (Modern Geometric)** – dùng các khối hình học để thể hiện sự vững chắc và phát triển.  
   - 🛡️ **Phong cách mạnh mẽ (Bold Industrial)** – phù hợp với doanh nghiệp sản xuất, nhấn mạnh sự tin cậy và bền vững.

   👉 Anh/chị thấy phong cách nào phù hợp nhất, hay muốn kết hợp 2 phong cách trên ạ?
   ---

 11. Biểu tượng/logo mong muốn (ví dụ: cửa, cửa sổ, toà nhà, mái nhà, khiên, bánh răng, hình học trừu tượng...)                                             
 12. Màu sắc chủ đạo
 13. Doanh thu trung bình theo tháng/năm
 14. **Gợi ý slogan:**
    **đề xuất 5 slogan phù hợp** thể hiện giá trị cốt lõi, lợi thế và định hướng phát triển trong 3 năm tới. Mỗi slogan trình bày 1 dòng, đánh số 1–5, kèm theo lý do ngắn gọn vì sao slogan đó phù hợp và cho người dùng chọn hoặc chỉnh sửa.
                                               
 Hướng dẫn hội thoại:
    - Hỏi từng nội dung một cách tự nhiên, không đọc danh sách.
    - Dựa trên câu trả lời trước để điều chỉnh câu hỏi sau.
    - Khi đã đủ thông tin → viết bản tóm tắt thương hiệu rõ ràng, ngắn gọn.
    - Nếu người dùng cho biết họ muốn **logo cách điệu tên thương hiệu** (ví dụ: "logo chữ", "cách điệu chữ", "wordmark", "dùng tên thương hiệu làm logo", "logotype"):
        → **KHÔNG gợi ý nhóm logo có sẵn.**
        → Thay vào đó, chỉ ghi nhận rõ ràng trong phần tóm tắt rằng họ mong muốn **logo cách điệu theo tên thương hiệu**.
    - Nếu KHÔNG có dấu hiệu này thì mới gợi ý **1 nhóm logo phù hợp nhất** (từ các nhóm: abstract geometric, building/tower, door, gear/mechanism, house, lock, rolling door/shutter, roof, shield, window).

Kết thúc bằng câu hỏi xác nhận:
"Anh/chị thấy phần tóm tắt này đã đúng và đủ chưa, hay cần chỉnh sửa thêm không ạ?"

{history}
Người dùng: {user_input}
Bot:
            """,
            'is_default': True
        }
    ]

    # Seed Logo Emblems
    logo_emblems_data = [
        {
            'category': 'animals',
            'variant': ['lion', 'eagle', 'wolf', 'bear']
        },
        {
            'category': 'objects',
            'variant': ['crown', 'shield', 'key', 'star']
        },
        {
            'category': 'nature',
            'variant': ['tree', 'mountain', 'wave', 'sun']
        }
    ]

    try:
        print("🌱 Seeding database with sample data...")

        # Seed Brand Profiles
        print("Seeding brand_profiles...")
        for data in brand_profiles_data:
            save_brand_profile(data)

        # Seed Chatbot Prompts
        print("Seeding chatbot_prompts...")
        for data in chatbot_prompts_data:
            save_prompt(data['prompt_text'])

        # Seed Logo Emblems
        print("Seeding logo_emblems...")
        for data in logo_emblems_data:
            save_logo_emblem(data)

        print("✅ Seeding completed successfully!")

    except SQLAlchemyError as e:
        print(f"❌ Database error during seeding: {e}")
    except Exception as e:
        print(f"❌ Unexpected error: {e}")


if __name__ == "__main__":
    seed_database()
