const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

export async function getEmblemVariants(emblemId: string | string[]) {
  try {
    const emblemIds = Array.isArray(emblemId) ? emblemId : [emblemId]

    const queryParams = emblemIds.map((id) => `emblemId=${encodeURIComponent(id)}`).join("&")

    const response = await fetch(`${API_BASE_URL}/api/v1/logo/emblem/variant/search?${queryParams}`, {
    method: "GET",
    headers: { "ngrok-skip-browser-warning": "true" },
  })

    if (!response.ok) {
      throw new Error(`Failed to fetch emblem variants: ${response.statusText}`)
    }

    const data = await response.json()
    if (data && Array.isArray(data.results)) {
      const seen = new Set<string>()
      data.results = data.results.filter((item: any) => {
        const key = (item?.name || "").trim().toLowerCase()
        if (!key) return true
        if (seen.has(key)) return false
        seen.add(key)
        return true
      }).map((item: any, idx: number) => ({
        variantID: item?.variantID ?? item?.url ?? `${data?.emblemId || "emblem"}-${idx}`,
        url: item?.url,
        name: item?.name,
      }))
    }
    return data
  } catch (error) {
    console.error("Error fetching emblem variants:", error)
    throw error
  }
}
