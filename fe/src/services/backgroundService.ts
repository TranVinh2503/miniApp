import type { BackgroundResponse } from "../types/background"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

export async function getBackgrounds(): Promise<BackgroundResponse> {
  console.log("[v0] Fetching backgrounds from:", `${API_BASE_URL}/api/v1/logo/background/search`)

  const response = await fetch(`${API_BASE_URL}/api/v1/logo/background/search`, {
    method: "GET",
    headers: { "ngrok-skip-browser-warning": "true" },
  })

  console.log("[v0] Backgrounds response status:", response.status)

  if (!response.ok) {
    const errorText = await response.text()
    console.error("[v0] Backgrounds error response:", errorText)
    throw new Error(`Failed to fetch backgrounds: ${response.status}`)
  }

  const data = await response.json()
  console.log("[v0] Backgrounds response data:", data)

  return data
}
