const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"

export async function searchEmblems(keywords: string[]): Promise<any[]> {
  const params = new URLSearchParams()
  keywords.forEach((kw) => params.append("keyword", kw))

  const res = await fetch(`${API_BASE_URL}/api/v1/logo/emblem/search?${params.toString()}`, {
    method: "GET",
    headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
  })

  if (!res.ok) throw new Error(await res.text())

  const data = await res.json()
  console.log("[v0] Raw API response:", data)

  // Backend trả về format: { results: [...], state: "getEmblem" }
  if (data && data.results && Array.isArray(data.results)) {
    return data.results
  }

  // Fallback: return empty array
  console.warn("[v0] Unexpected API response format, returning empty array")
  return []
}
