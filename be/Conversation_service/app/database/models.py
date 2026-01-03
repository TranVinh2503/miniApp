from sqlalchemy import Column, Integer, String, DateTime, Text, JSON, Boolean
from sqlalchemy.sql import func
from app.database.connection import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    role = Column(String, default="user")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class BrandProfile(Base):
    __tablename__ = "brand_profiles"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, index=True)
    dealer_id = Column(String, index=True)
    brand_name_full = Column(String)
    phone_number = Column(String)
    business_model = Column(String)
    slogan = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # JSONB fields for nested/complex data
    location = Column(JSON)
    main_services = Column(JSON)  # list
    product_portfolio = Column(JSON)  # list of dicts
    target_customers = Column(JSON)  # list
    competitive_advantage = Column(JSON)  # list
    core_values = Column(JSON)  # list
    future_vision = Column(JSON)  # list
    logo_style = Column(JSON)  # list
    main_color = Column(JSON)  # list
    revenue = Column(JSON)  # list
    logo_shape = Column(JSON)  # list

class ChatbotPrompt(Base):
    __tablename__ = "chatbot_prompts"

    id = Column(Integer, primary_key=True, index=True)
    prompt_text = Column(Text, nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now())
    is_default = Column(Boolean, default=False)
    reset_at = Column(DateTime(timezone=True), nullable=True)

class LogoEmblem(Base):
    __tablename__ = "logo_emblems"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String)
    variant = Column(JSON)  # list of variants
