import { getApiUrl } from "../config/env"

export type AiPhotoCategory = {
  id: string
  name: string
  prompt: string
  instruction?: string
}

export type AiPhotoProduct = {
  id: string
  name: string
  categoryId: string
  imageUrl: string
}

export type AiPhotoAnalysis = {
  id: string
  imageUrl: string
  description?: string
  createdAt: string
  address?: string | null
  capturedAt?: string | null
  gpsLat?: number | null
  gpsLng?: number | null
  rawJson?: unknown
  productId?: string
  updatedAt?: string
}

type CursorList<T> = {
  items: T[]
  nextCursor?: string
}

async function request<T>(path: string, init?: RequestInit, timeoutMs = 20000): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(getApiUrl(path), {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.headers || {}),
        Authorization: token ? `Bearer ${token}` : "",
        'ngrok-skip-browser-warning': 'true',
      },
      signal: controller.signal,
    })
    if (!res.ok) {
      let detail = ''
      try { const j = await res.json(); detail = j?.message || JSON.stringify(j) } catch {}
      throw new Error(`HTTP ${res.status}${detail ? `: ${detail}` : ''}`)
    }
    return res.json() as Promise<T>
  } catch (e) {
    if ((e as any)?.name === 'AbortError') {
      throw new Error('Request timeout. Có thể do CORS/Network không phản hồi.')
    }
    throw e
  } finally {
    clearTimeout(timer)
  }
}

export function listCategories(params?: { q?: string; limit?: number; cursor?: string }) {
  const qs = new URLSearchParams()
  if (params?.q) qs.set('q', params.q)
  if (params?.limit) qs.set('limit', String(params.limit))
  if (params?.cursor) qs.set('cursor', params.cursor)
  return request<CursorList<AiPhotoCategory>>(`/api/v1/aiPhoto/categories${qs.toString() ? `?${qs}` : ''}`)
}

export function createCategory(payload: { name: string; prompt: string; instruction?: string }) {
  return request<AiPhotoCategory>(`/api/v1/aiPhoto/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function updateCategory(id: string, payload: Partial<{ name: string; prompt: string; instruction?: string }>) {
  return request<AiPhotoCategory>(`/api/v1/aiPhoto/categories/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function deleteCategory(id: string) {
  return request<{ deleted: boolean }>(`/api/v1/aiPhoto/categories/${id}`, { method: 'DELETE' })
}

export function createProduct(payload: { name: string; categoryId: string; imageUrl: string }) {
  return request<AiPhotoProduct>(`/api/v1/aiPhoto/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function updateProduct(id: string, payload: Partial<{ name: string; categoryId: string; imageUrl: string }>) {
  return request<AiPhotoProduct>(`/api/v1/aiPhoto/products/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function deleteProduct(id: string) {
  return request<{ deleted: boolean }>(`/api/v1/aiPhoto/products/${id}`, { method: 'DELETE' })
}

export function listProductsByCategory(categoryId: string, params?: { limit?: number; cursor?: string }) {
  const qs = new URLSearchParams()
  if (params?.limit) qs.set('limit', String(params.limit))
  if (params?.cursor) qs.set('cursor', params.cursor)
  return request<CursorList<AiPhotoProduct>>(`/api/v1/aiPhoto/products/by-category/${categoryId}${qs.toString() ? `?${qs}` : ''}`)
}

export function listAnalysisByProduct(productId: string, params?: { limit?: number; cursor?: string }) {
  const qs = new URLSearchParams()
  if (params?.limit) qs.set('limit', String(params.limit))
  if (params?.cursor) qs.set('cursor', params.cursor)
  return request<CursorList<AiPhotoAnalysis>>(`/api/v1/aiPhoto/analysis/by-product/${productId}${qs.toString() ? `?${qs}` : ''}`)
}

export function listAnalysisAll(params?: { limit?: number; cursor?: string }) {
  const qs = new URLSearchParams()
  if (params?.limit) qs.set('limit', String(params.limit))
  if (params?.cursor) qs.set('cursor', params.cursor)
  return request<CursorList<AiPhotoAnalysis>>(`/api/v1/aiPhoto/analysis/by-product/${qs.toString() ? `?${qs}` : ''}`)
}
