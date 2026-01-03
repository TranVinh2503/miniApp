# Database Migration: MongoDB to PostgreSQL

## Tasks to Complete

### 1. Update Dependencies
- [x] Update requirements.txt: Replace pymongo with psycopg2-binary and SQLAlchemy

### 2. Update Configuration
- [x] Modify app/core/config.py: Add PostgreSQL connection settings, remove MongoDB

### 3. Rewrite Database Connection
- [x] Rewrite app/database/connection.py: Use SQLAlchemy engine for PostgreSQL

### 4. Redesign Database Setup
- [x] Redesign app/database/setup.py: Create PostgreSQL tables with SQLAlchemy models
- [x] For brand_profiles table: Use separate columns for simple fields and JSONB for nested data

### 5. Convert CRUD Operations
- [x] Convert app/database/crud.py: Use SQLAlchemy ORM for all CRUD operations
- [x] Handle data type conversions (ObjectId → serial primary key, datetime handling)

### 6. Update Dockerfile
- [x] Update Dockerfile if needed for PostgreSQL

### 7. Testing and Verification
- [x] Test table creation with new setup.py (✅ Success)
- [ ] Verify CRUD operations work correctly
- [ ] Test API endpoints that interact with database
