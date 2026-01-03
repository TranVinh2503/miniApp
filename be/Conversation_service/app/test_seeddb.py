from app.database.crud import save_brand_profile, get_all_brand_profiles
from sqlalchemy.exc import SQLAlchemyError

def seed_database():
    seed_data = [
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

    try:
        print("🌱 Seeding database with sample data...")
        for data in seed_data:
            save_brand_profile(data)

        profiles = get_all_brand_profiles()
        print(f"✅ Seeding completed! Total records: {len(profiles)}")

    except SQLAlchemyError as e:
        print(f"❌ Database error during seeding: {e}")
    except Exception as e:
        print(f"❌ Unexpected error: {e}")


if __name__ == "__main__":
    seed_database()
