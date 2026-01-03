"use client"

import { useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { useChat } from "../hooks/useChat"
import { ChatMessage } from "./ChatMessage"
import { ChatInput } from "./ChatInput"
import { Loader2 } from "lucide-react"

interface ChatContainerProps {
  userID: string
}

export const ChatContainer = ({ userID }: ChatContainerProps) => {
  const { messages, isLoading, isFinished, sendMessage, initializeChat, messagesEndRef } = useChat(userID)

  const navigate = useNavigate()
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    initializeChat()
  }, [initializeChat])

  // ⬇️ Điều hướng ngay khi FR1 kết thúc
  useEffect(() => {
    if (isFinished) {
      navigate("/concepts")
    }
  }, [isFinished, navigate])

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight
    }
  }, [messages, isLoading])

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center">
              <Loader2 size={18} className="animate-spin" />
            </div>
            <div className="bg-white text-gray-800 border border-gray-200 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <ChatInput onSendMessage={sendMessage} disabled={isLoading} isFinished={isFinished} />
    </div>
  )
}
