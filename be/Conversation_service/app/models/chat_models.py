from pydantic import BaseModel, Field, validator

# --- MODELS ---
class ChatRequest(BaseModel):
    userID: str
    user_input: str


class ChatResponse(BaseModel):
    message: str
    finished: bool
    receiverID: str
    sessionID: str

class PromptUpdateRequest(BaseModel):
    new_prompt: str = Field(..., min_length=1, description="Prompt text for chatbot")

    @validator('new_prompt')
    def validate_and_clean_prompt(cls, v):
        if not isinstance(v, str):
            raise ValueError('Prompt phải là chuỗi ký tự')

        # Loại bỏ whitespace thừa ở đầu và cuối
        cleaned = v.strip()

        # Kiểm tra độ dài sau khi clean
        if len(cleaned) < 1:
            raise ValueError('Prompt không được rỗng')

        # Loại bỏ null bytes có thể gây lỗi
        cleaned = cleaned.replace('\x00', '')

        # Giữ lại tất cả ký tự đặc biệt, dấu "", emoji, etc.
        # Không giới hạn độ dài để linh hoạt hơn
        return cleaned
