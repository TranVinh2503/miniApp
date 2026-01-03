import type { ChatRequest, ChatResponse } from "../types/chat"

// Prefer relative path when running via Vite dev server with proxy
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

export const chatService = {
  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    try {
      const url = `${API_BASE_URL}/api/v1/logo/chat`
      console.log("[v0] ChatService POST:", url)

      // Abort after 60s to avoid hanging requests during dev
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 60000)

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userID: request.userID,
          user_input: request.text_input
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("API Error:", response.status, errorText)
        throw new Error(`API Error: ${response.status} - ${errorText}`)
      }

      return response.json()
    } catch (error) {
      console.error("Chat service error:", error)
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error("Không thể kết nối với server. Vui lòng kiểm tra backend đang chạy.")
      }
      if ((error as any)?.name === "AbortError") {
        throw new Error("Kết nối tới server quá thời gian chờ (timeout). Kiểm tra backend hoặc mạng.")
      }
      throw error
    }
  },
}
