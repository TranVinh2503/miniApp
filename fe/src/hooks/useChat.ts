"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import type { ChatMessage, ChatResponse } from "../types/chat"
import { chatService } from "../services/chatService"
import { getBranding } from "../services/brandingService"
import { createJob } from "../services/jobService"
import type { BrandingProfile } from "../types/branding"

export const useChat = (userID: string) => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [sessionID, setSessionID] = useState<string | null>(null)
  const [isFinished, setIsFinished] = useState(false)
  const [brandingProfile, setBrandingProfile] = useState<BrandingProfile | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const TTL_MS = 4 * 60 * 60 * 1000

  // Storage keys for persistence
  const storageKey = `chat_${userID}`
  const sessionStorageKey = `session_${userID}`

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  // Load saved chat state on mount
  useEffect(() => {
    const savedMessages = localStorage.getItem(storageKey)
    const savedSession = localStorage.getItem(sessionStorageKey)
    
    if (savedMessages) {
      try {
        const parsedMessages = JSON.parse(savedMessages).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
        setMessages(parsedMessages)
        console.log("[v0] Restored chat history:", parsedMessages.length, "messages")
      } catch (error) {
        console.error("[v0] Failed to parse saved messages:", error)
        localStorage.removeItem(storageKey)
      }
    }
    
    if (savedSession) {
      try {
        const sessionData = JSON.parse(savedSession)
        const ts = Number(sessionData.timestamp)
        const expired = !ts || Date.now() - ts > TTL_MS
        if (expired) {
          localStorage.removeItem(sessionStorageKey)
          localStorage.removeItem(storageKey)
          localStorage.removeItem("sessionID")
          localStorage.removeItem("jobID")
          setMessages([])
          setSessionID(null)
          setIsFinished(false)
          console.log("[v0] Session expired, cleared state for user:", userID)
        } else {
          setSessionID(sessionData.sessionID)
          setIsFinished(sessionData.isFinished)
          console.log("[v0] Restored session:", sessionData)
        }
      } catch (error) {
        console.error("[v0] Failed to parse saved session:", error)
        localStorage.removeItem(sessionStorageKey)
      }
    }
  }, [userID, storageKey, sessionStorageKey])

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(storageKey, JSON.stringify(messages))
    }
  }, [messages, storageKey])

  // Save session state to localStorage whenever it changes
  useEffect(() => {
    if (sessionID || isFinished) {
      localStorage.setItem(sessionStorageKey, JSON.stringify({
        sessionID,
        isFinished,
        timestamp: Date.now(),
      }))
      if (sessionID) {
        localStorage.setItem("sessionID", sessionID)
      }
    }
  }, [sessionID, isFinished, sessionStorageKey])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const createJobWhenFinished = async () => {
      if (isFinished && sessionID) {
        const existingJobID = localStorage.getItem("jobID")
        if (!existingJobID) {
          try {
            console.log("[v0] Chat finished, creating job for session:", sessionID)
            const jobResponse = await createJob({
              sessionID,
              mode: "default",
            })
            localStorage.setItem("jobID", jobResponse.jobID)
            console.log("[v0] Job created with ID:", jobResponse.jobID)
          } catch (error) {
            console.error("[v0] Failed to create job:", error)
          }
        }
      }
    }

    createJobWhenFinished()
  }, [isFinished, sessionID])

  useEffect(() => {
    const fetchBrandingProfile = async () => {
      if (isFinished && sessionID && !brandingProfile) {
        try {
          console.log("[v0] Fetching branding profile for session:", sessionID)
          const profile = await getBranding({ session_id: sessionID })
          setBrandingProfile(profile)
          console.log("[v0] Branding profile loaded:", profile)
        } catch (error) {
          console.error("[v0] Failed to fetch branding profile:", error)
        }
      }
    }

    fetchBrandingProfile()
  }, [isFinished, sessionID, brandingProfile])

  const initializeChat = useCallback(async () => {
    // Don't initialize if we already have messages (restored from localStorage)
    if (messages.length > 0) {
      console.log("[v0] Chat already initialized, skipping")
      return
    }

    // Don't initialize if we already have a session
    if (sessionID) {
      console.log("[v0] Session already exists, skipping initialization")
      return
    }

    console.log("[v0] Initializing new chat session")
    setIsLoading(true)
    try {
      const response: ChatResponse = await chatService.sendMessage({
        userID,
        text_input: "Xin chào",
      })

      setSessionID(response.sessionID)
      setIsFinished(response.finished)

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.message,
        timestamp: new Date(),
      }

      setMessages([assistantMessage])
    } catch (error) {
      console.error("Failed to initialize chat:", error)
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content: error instanceof Error ? error.message : "Không thể khởi tạo chat. Vui lòng kiểm tra kết nối.",
        timestamp: new Date(),
      }
      setMessages([errorMessage])
    } finally {
      setIsLoading(false)
    }
  }, [userID, messages.length, sessionID])

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: text,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, userMessage])
      setIsLoading(true)

      try {
        const response: ChatResponse = await chatService.sendMessage({
          userID,
          text_input: text,
        })

        setSessionID(response.sessionID)
        setIsFinished(response.finished)

        const assistantMessage: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: response.message,
          timestamp: new Date(),
        }

        setMessages((prev) => [...prev, assistantMessage])
      } catch (error) {
        console.error("Failed to send message:", error)
        const errorMessage: ChatMessage = {
          id: `error-${Date.now()}`,
          role: "assistant",
          content: error instanceof Error ? error.message : "Xin lỗi, đã xảy ra lỗi. Vui lòng thử lại.",
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      } finally {
        setIsLoading(false)
      }
    },
    [userID, isLoading],
  )

  return {
    messages,
    isLoading,
    sessionID,
    isFinished,
    brandingProfile,
    sendMessage,
    initializeChat,
    messagesEndRef,
  }
}
