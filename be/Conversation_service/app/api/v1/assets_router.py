# routers/assets_router.py
from fastapi import APIRouter, File, UploadFile, HTTPException, Header, Depends
from botocore.client import Config
import boto3
import os
from dotenv import load_dotenv
import uuid
import datetime
from pydantic import BaseModel
from typing import List, Optional
from app.database.crud import save_logo_emblem, update_logo_emblem_in_db, delete_logo_emblem_from_db
from bson import ObjectId
 
# --- Load biến môi trường ---
load_dotenv()

R2_ACCESS_KEY = "9f52aa70921e2692d8b66a3b07a45f79"
R2_SECRET_KEY = "5869b5a3d90435800fa91eddb4ac10846eade74e68697a1f7189800dde9b36c0"
R2_ACCOUNT_ID = "c14346f00953b6edd31ac6285950f371"
R2_BUCKET_NAME = "austdoor"
ADMIN_TOKEN = "tWHq761TPWQhP4ztx+1frOXyqUAea6yvCx5oVoSS54A="
PUBLIC_BASE_URL = "https://pub-0fb0d577adfe4917a76fe1d7f5297aab.r2.dev"

if not all([R2_ACCESS_KEY, R2_SECRET_KEY, R2_ACCOUNT_ID, R2_BUCKET_NAME]):
    raise RuntimeError("⚠️ Thiếu thông tin R2 trong file .env!")

# --- Endpoint URL cho Cloudflare R2 ---
R2_ENDPOINT_URL = f"https://{R2_ACCOUNT_ID}.r2.cloudflarestorage.com"

# --- Khởi tạo client boto3 ---
s3 = boto3.client(
    "s3",
    endpoint_url=R2_ENDPOINT_URL,
    aws_access_key_id=R2_ACCESS_KEY,
    aws_secret_access_key=R2_SECRET_KEY,
    config=Config(signature_version="s3v4"),
)

# --- Khởi tạo Router ---
router = APIRouter(prefix="/api/v1/assets", tags=["Assets"])


# -----------------------------
# ✅ API upload file lên R2
# -----------------------------
@router.post("/upload")
async def upload_asset(
    file: UploadFile = File(...)
):
    """Upload file (png/svg/jpg/ico/...) lên Cloudflare R2"""

    # 2️⃣ Kiểm tra định dạng file
    ext = os.path.splitext(file.filename)[1]
    if ext.lower() not in [".png", ".jpg", ".jpeg", ".svg", ".ico"]:
        raise HTTPException(status_code=400, detail="Định dạng file không được hỗ trợ.")

    def build_key(original_name: str, mimetype: str) -> str:
        ext_from_mime = (mimetype.split("/")[-1] if (mimetype and "/" in mimetype) else "")
        ext_from_name = os.path.splitext(original_name or "")[1].lstrip(".")
        ext2 = (ext_from_name or ext_from_mime or "bin").lower()
        stamp = datetime.datetime.utcnow().strftime("%Y-%m-%d")
        rand = uuid.uuid4().hex[:16]
        return f"uploads/{stamp}/{rand}.{ext2}"

    def build_public_url(key: str) -> str:
        if PUBLIC_BASE_URL:
            return f"{PUBLIC_BASE_URL.rstrip('/')}/{key}"
        # Fallbacks phòng khi thay đổi ý định về hardcode
        endpoint = f"https://{R2_ACCOUNT_ID}.r2.cloudflarestorage.com" if R2_ACCOUNT_ID else ""
        if endpoint:
            return f"{endpoint.rstrip('/')}/{R2_BUCKET_NAME}/{key}"
        if R2_BUCKET_NAME and R2_ACCOUNT_ID:
            return f"https://{R2_BUCKET_NAME}.{R2_ACCOUNT_ID}.r2.dev/{key}"
        return f"/{key}"

    key = build_key(file.filename, file.content_type)

    try:
        body = await file.read()
        s3.put_object(
            Bucket=R2_BUCKET_NAME,
            Key=key,
            Body=body,
            ContentType=file.content_type or "application/octet-stream",
        )

        public_url = build_public_url(key)

        return {
            "status": "done",
            "url": public_url
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi upload: {str(e)}")


# -----------------------------
# ✅ API thêm nhóm biểu tượng logo
# -----------------------------

# --- Models ---
class EmblemVariant(BaseModel):
    variantName: str
    url: str

class EmblemGroup(BaseModel):
    emblemId: Optional[str]
    category: str
    variant: List[EmblemVariant]

# --- API thêm nhóm biểu tượng ---
@router.post("/logo/emblem/add")
def add_logo_emblem(data: EmblemGroup):
    """
    ➕ API: Thêm nhóm biểu tượng logo mới
    - Endpoint: /api/v1/assets/logo/emblem/add
    - Header: Authorization: Bearer <token>
    - Body:
        {
            "category": "door",
            "variant": [
                {"variantName": "door1", "url": "https://..."},
                {"variantName": "door2", "url": "https://..."}
            ]
        }
    """
    try:
        # Lưu vào MongoDB
        inserted_id = save_logo_emblem(data.dict())
        if not inserted_id:
            raise HTTPException(status_code=500, detail="Không thể lưu emblem vào cơ sở dữ liệu")

        return {
            "status": "done",
            "data": data.dict()
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi khi thêm emblem: {str(e)}")

@router.put("/logo/emblem/edit")
def update_logo_emblem(data: EmblemGroup):
    """Cập nhật thông tin nhóm biểu tượng (emblem group)"""

    # 2️⃣ Kiểm tra có emblemId không
    if not data.emblemId:
        raise HTTPException(status_code=400, detail="Thiếu trường emblemId để cập nhật")

    try:
        updated = update_logo_emblem_in_db(
            emblem_id=data.emblemId,
            category=data.category,
            variants=[v.dict() for v in data.variant]
        )

        if not updated:
            raise HTTPException(status_code=404, detail="Không tìm thấy emblem cần cập nhật")

        return {
            "status": "done",
            "data": {
                "category": data.category,
                "emblemId": data.emblemId,
                "variant": [v.dict() for v in data.variant]
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi khi cập nhật emblem: {str(e)}")

# --- API xóa nhóm biểu tượng ---
@router.delete("/logo/emblem/delete")
def delete_logo_emblem(data: EmblemGroup):
    """Xóa nhóm biểu tượng (emblem group) theo emblemId"""

    # 2️⃣ Kiểm tra emblemId
    if not data.emblemId:
        raise HTTPException(status_code=400, detail="Thiếu emblemId để xóa")

    try:
        deleted = delete_logo_emblem_from_db(data.emblemId)
        if not deleted:
            raise HTTPException(status_code=404, detail="Không tìm thấy emblem cần xóa")

        return {"status": "done"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi khi xóa emblem: {str(e)}")
