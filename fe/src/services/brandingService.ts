const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

export interface GetBrandingParams {
  session_id?: string
}

export const getBranding = async (params?: GetBrandingParams) => {
  const queryParams = new URLSearchParams()

  if (params?.session_id) {
    queryParams.append("session_id", params.session_id)
  }

  const url = `${API_BASE_URL}/api/v1/logo/getBranding${queryParams.toString() ? `?${queryParams.toString()}` : ""}`

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  })

  if (!response.ok) {
    throw new Error("Failed to fetch branding profile")
  }

  return response.json()
}
