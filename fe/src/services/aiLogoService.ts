import type { AILogoResponse } from "../types/emblem" // Assuming AILogoResponse is defined in emblem.ts
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

export async function generateAILogos(sessionId: string, brandingInfo: string): Promise<AILogoResponse[]> {
  try {
    console.log("[v0] Generating AI logos for session:", sessionId)

    const response = await fetch(`${API_BASE_URL}/api/v1/logo/ai/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        session_id: sessionId,
        count: 5,
        prompt: brandingInfo,
      }),
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    const data = await response.json()
    console.log("[v0] AI logos generated:", data)

    // Handle different response formats
    if (Array.isArray(data)) {
      return data
    } else if (data.logos && Array.isArray(data.logos)) {
      return data.logos
    } else if (data.data && Array.isArray(data.data)) {
      return data.data
    }

    return []
  } catch (error) {
    console.error("[v0] Failed to generate AI logos:", error)
    throw error
  }
}
