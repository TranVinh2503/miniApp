# app/database/crud.py
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy.orm import Session
from app.database.connection import SessionLocal
from app.database.models import User, BrandProfile, ChatbotPrompt, LogoEmblem

# --- USER ---
def create_user(username: str, password: str, role: str = "user"):
    db: Session = SessionLocal()
    try:
        # Check if user exists
        existing_user = db.query(User).filter(User.username == username).first()
        if existing_user:
            return None

        hashed_pw = generate_password_hash(password)
        user = User(
            username=username,
            password=hashed_pw,
            role=role
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return {
            "id": user.id,
            "username": user.username,
            "role": user.role,
            "created_at": user.created_at
        }
    except Exception as e:
        db.rollback()
        print(f"❌ Error creating user: {e}")
        return None
    finally:
        db.close()


def find_user_by_username(username: str):
    db: Session = SessionLocal()
    try:
        user = db.query(User).filter(User.username == username).first()
        if user:
            return {
                "id": user.id,
                "username": user.username,
                "password": user.password,
                "role": user.role,
                "created_at": user.created_at
            }
        return None
    except Exception as e:
        print(f"❌ Error finding user: {e}")
        return None
    finally:
        db.close()


def verify_password(plain_pw: str, hashed_pw: str):
    return check_password_hash(hashed_pw, plain_pw)


# --- LOGO EMBLEMS ---
def save_logo_emblem(data: dict):
    db: Session = SessionLocal()
    try:
        emblem = LogoEmblem(
            category=data.get("category"),
            variant=data.get("variant", [])
        )
        db.add(emblem)
        db.commit()
        db.refresh(emblem)
        return emblem.id
    except Exception as e:
        db.rollback()
        print(f"❌ Error saving emblem: {e}")
        return None
    finally:
        db.close()


def update_logo_emblem_in_db(emblem_id: int, category: str, variants: list):
    db: Session = SessionLocal()
    try:
        emblem = db.query(LogoEmblem).filter(LogoEmblem.id == emblem_id).first()
        if not emblem:
            return False

        emblem.category = category
        emblem.variant = variants
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"❌ Error updating emblem: {e}")
        return False
    finally:
        db.close()


def delete_logo_emblem_from_db(emblem_id: int):
    db: Session = SessionLocal()
    try:
        emblem = db.query(LogoEmblem).filter(LogoEmblem.id == emblem_id).first()
        if not emblem:
            return False

        db.delete(emblem)
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"❌ Error deleting emblem: {e}")
        return False
    finally:
        db.close()


# --- BRAND PROFILE ---
def save_brand_profile(data: dict):
    db: Session = SessionLocal()
    try:
        print("Data", data)
        brand_profile = BrandProfile(
            session_id=data.get("session_id"),
            dealer_id=data.get("dealer_id"),
            brand_name_full=data.get("brand_name_full"),
            phone_number=data.get("phone_number"),
            business_model=data.get("business_model"),
            slogan=data.get("slogan"),
            location=data.get("location", {}),
            main_services=data.get("main_services", []),
            product_portfolio=data.get("product_portfolio", []),
            target_customers=data.get("target_customers", []),
            competitive_advantage=data.get("competitive_advantage", []),
            core_values=data.get("core_values", []),
            future_vision=data.get("future_vision", []),
            logo_style=data.get("logo_style", []),
            main_color=data.get("main_color", []),
            revenue=data.get("revenue", []),
            logo_shape=data.get("logo_shape", [])
        )
        db.add(brand_profile)
        db.commit()
        db.refresh(brand_profile)
        print("SaveDB", brand_profile.id)
        return brand_profile.id
    except Exception as e:
        db.rollback()
        print(f"❌ Error saving brand_profile: {e}")
        return None
    finally:
        db.close()


def get_brand_profile_by_session(session_id: str):
    db: Session = SessionLocal()
    try:
        brand_profile = db.query(BrandProfile).filter(BrandProfile.session_id == session_id).first()
        if not brand_profile:
            return None

        return {
            "id": brand_profile.id,
            "session_id": brand_profile.session_id,
            "dealer_id": brand_profile.dealer_id,
            "brand_name_full": brand_profile.brand_name_full,
            "phone_number": brand_profile.phone_number,
            "business_model": brand_profile.business_model,
            "slogan": brand_profile.slogan,
            "location": brand_profile.location,
            "main_services": brand_profile.main_services,
            "product_portfolio": brand_profile.product_portfolio,
            "target_customers": brand_profile.target_customers,
            "competitive_advantage": brand_profile.competitive_advantage,
            "core_values": brand_profile.core_values,
            "future_vision": brand_profile.future_vision,
            "logo_style": brand_profile.logo_style,
            "main_color": brand_profile.main_color,
            "revenue": brand_profile.revenue,
            "logo_shape": brand_profile.logo_shape,
            "created_at": brand_profile.created_at
        }
    except Exception as e:
        print(f"❌ Error getting brand profile: {e}")
        return None
    finally:
        db.close()


def get_all_brand_profiles():
    db: Session = SessionLocal()
    try:
        brand_profiles = db.query(BrandProfile).order_by(BrandProfile.id.desc()).all()
        results = []
        for bp in brand_profiles:
            results.append({
                "id": bp.id,
                "session_id": bp.session_id,
                "dealer_id": bp.dealer_id,
                "brand_name_full": bp.brand_name_full,
                "phone_number": bp.phone_number,
                "business_model": bp.business_model,
                "slogan": bp.slogan,
                "location": bp.location,
                "main_services": bp.main_services,
                "product_portfolio": bp.product_portfolio,
                "target_customers": bp.target_customers,
                "competitive_advantage": bp.competitive_advantage,
                "core_values": bp.core_values,
                "future_vision": bp.future_vision,
                "logo_style": bp.logo_style,
                "main_color": bp.main_color,
                "revenue": bp.revenue,
                "logo_shape": bp.logo_shape,
                "created_at": bp.created_at
            })
        return results
    except Exception as e:
        print(f"❌ Error getting all brand profiles: {e}")
        return []
    finally:
        db.close()


# --- PROMPT ---
def get_latest_prompt():
    db: Session = SessionLocal()
    try:
        prompt = db.query(ChatbotPrompt).order_by(ChatbotPrompt.id.desc()).first()
        return prompt.prompt_text if prompt else None
    except Exception as e:
        print(f"❌ Error getting latest prompt: {e}")
        return None
    finally:
        db.close()


def save_prompt(prompt_text: str):
    db: Session = SessionLocal()
    try:
        prompt = ChatbotPrompt(prompt_text=prompt_text)
        db.add(prompt)
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"❌ Error saving prompt: {e}")
        return False
    finally:
        db.close()


def reset_prompt(default_text: str):
    db: Session = SessionLocal()
    try:
        prompt = ChatbotPrompt(
            prompt_text=default_text,
            is_default=True,
            reset_at=datetime.utcnow()
        )
        db.add(prompt)
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"❌ Error resetting prompt: {e}")
        return False
    finally:
        db.close()
