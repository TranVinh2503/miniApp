# ----------- Base Image -----------
FROM python:3.11-slim

# ----------- Working Directory -----------
WORKDIR /app

# ----------- Install System Dependencies -----------
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# ----------- Copy Requirements & Install -----------
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ----------- Copy Source Code -----------
COPY . .

# ----------- Expose Port -----------
EXPOSE 8000

# ----------- Command to run FastAPI -----------
CMD ["bash", "-c", "PYTHONPATH=/app python app/database/setup.py && PYTHONPATH=/app python app/database/seed_db.py && PYTHONPATH=/app uvicorn app.main:app --host 0.0.0.0 --port 8000"]
