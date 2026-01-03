import type { LayoutCategoryResponse, LayoutListResponse, LayoutDetails } from "../types/layout"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

export async function getLayoutCategories(): Promise<LayoutCategoryResponse> {
  const url = `${API_BASE_URL}/api/v1/logo/layout/category`

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch layout categories: ${response.statusText}`)
  }

  return await response.json()
}

export async function getLayoutList(categoryID: string): Promise<LayoutListResponse> {
  const url = `${API_BASE_URL}/api/v1/logo/layout/list?categoryID=${categoryID}`

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch layouts: ${response.statusText}`)
  }

  return await response.json()
}

export async function getLayoutMetadata(layoutMetadataUrl: string): Promise<LayoutDetails> {
  const response = await fetch(layoutMetadataUrl, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch layout metadata: ${response.statusText}`)
  }

  return await response.json()
}

export async function getLayoutDetails(layoutID: string): Promise<LayoutDetails> {
  const url = `${API_BASE_URL}/api/v1/logo/layout/details?layoutID=${layoutID}`

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch layout details: ${response.statusText}`)
  }

  return await response.json()
}
