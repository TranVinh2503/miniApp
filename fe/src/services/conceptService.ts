const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

export async function fetchConcepts(params: {
  session_id?: string
  brief_id?: string
  count?: number
  mode?: "library" | "ai"
}) {
  const res = await fetch(`${API_BASE_URL}/api/v1/brand/concepts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
