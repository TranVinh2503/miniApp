from datetime import datetime, timedelta
import uuid
from langchain.memory import ConversationBufferMemory
from langchain_core.prompts import ChatPromptTemplate
from langchain.chains import LLMChain
from app.core.llm import llm
from app.database.crud import get_latest_prompt

sessions = {}  # {session_id: {"user_id": str, "expires_at": datetime, "memory": memory_object, "chain": chain_object}}
SESSION_EXPIRATION_HOURS = 4

def get_or_create_session(user_id: str):
    """Tạo hoặc lấy session đang hoạt động cho user"""
    now = datetime.utcnow()

    # Tìm session còn hạn cho user
    for sid, sess in sessions.items():
        if sess.get("user_id") == user_id and sess.get("expires_at") > now:
            return sid, sess

    # Nếu không có session hợp lệ → tạo mới với memory và chain riêng biệt
    session_id = str(uuid.uuid4())[:8]

    # Tạo memory riêng cho session này
    memory = ConversationBufferMemory(memory_key="history", input_key="user_input")

    # Lấy prompt từ DB và tạo chain riêng
    prompt_from_db = get_latest_prompt()
    if prompt_from_db:
        main_prompt = ChatPromptTemplate.from_template(prompt_from_db)
        main_chain = LLMChain(llm=llm, prompt=main_prompt, memory=memory, verbose=False)
    else:
        # Fallback nếu không có prompt trong DB
        main_prompt = ChatPromptTemplate.from_template("Bạn là trợ lý AI hữu ích. {history} Người dùng: {user_input} Bot:")
        main_chain = LLMChain(llm=llm, prompt=main_prompt, memory=memory, verbose=False)

    sessions[session_id] = {
        "user_id": user_id,
        "expires_at": now + timedelta(hours=SESSION_EXPIRATION_HOURS),
        "memory": memory,
        "chain": main_chain
    }

    print(f"🆕 New session created for user {user_id}: {session_id}")
    return session_id, sessions[session_id]

def update_session_chains():
    """Cập nhật prompt cho tất cả sessions đang hoạt động khi prompt được thay đổi"""
    now = datetime.utcnow()
    prompt_from_db = get_latest_prompt()

    if not prompt_from_db:
        print("⚠️ Không có prompt trong DB để cập nhật")
        return

    updated_count = 0
    for sid, sess in sessions.items():
        if sess.get("expires_at") > now:  # Chỉ cập nhật session còn hạn
            try:
                # Tạo prompt template mới
                new_prompt = ChatPromptTemplate.from_template(prompt_from_db)
                # Tạo chain mới với memory hiện tại
                new_chain = LLMChain(llm=llm, prompt=new_prompt, memory=sess["memory"], verbose=False)
                # Cập nhật chain trong session
                sess["chain"] = new_chain
                updated_count += 1
            except Exception as e:
                print(f"⚠️ Lỗi cập nhật chain cho session {sid}: {e}")

    print(f"✅ Đã cập nhật prompt cho {updated_count} sessions đang hoạt động")
