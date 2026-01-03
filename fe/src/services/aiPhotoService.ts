import type {
  AiPhotoCategoriesResponse,
  AiPhotoProductsResponse,
  AiPhotoGenerateResponse,
  AiPhotoCreateJobResponse,
  AiPhotoGenerateJob,
} from "../types/aiPhoto"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

export const aiPhotoService = {
  async fetchCategories(params?: { q?: string; limit?: number; cursor?: string }): Promise<AiPhotoCategoriesResponse> {
    const base = (API_BASE_URL as string).replace(/\/$/, "")
    const path = `/api/v1/aiPhoto/categories`
    const qs = new URLSearchParams()
    if (params?.q) qs.set("q", params.q)
    if (typeof params?.limit === "number") qs.set("limit", String(params.limit))
    if (params?.cursor) qs.set("cursor", params.cursor)
    const query = qs.toString()
    const href = base ? `${base}${path}${query ? `?${query}` : ""}` : `${path}${query ? `?${query}` : ""}`

    // Abort after 30s for categories
    // Long running job: allow up to 10 minutes
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 600000)

    try {
      const res = await fetch(href, {
        method: "GET",
        headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
        signal: controller.signal,
      })
      clearTimeout(timeoutId)

      if (!res.ok) {
        const text = await res.text()
        throw new Error(`API Error ${res.status}: ${text}`)
      }
      return res.json()
    } catch (err: any) {
      if (err?.name === "AbortError") throw new Error("Yêu cầu quá thời gian chờ (timeout)")
      if (err instanceof TypeError && err.message.includes("fetch")) {
        throw new Error("Không thể kết nối server. Kiểm tra VITE_API_BASE_URL hoặc proxy dev.")
      }
      throw err
    }
  },
  async fetchProductsByCategory(params: { categoryId: string; limit?: number; cursor?: string }): Promise<AiPhotoProductsResponse> {
    const base = (API_BASE_URL as string).replace(/\/$/, "")
    const path = `/api/v1/aiPhoto/products/by-category/${params.categoryId}`
    const qs = new URLSearchParams()
    if (typeof params?.limit === "number") qs.set("limit", String(params.limit))
    if (params?.cursor) qs.set("cursor", params.cursor)
    const query = qs.toString()
    const href = base ? `${base}${path}${query ? `?${query}` : ""}` : `${path}${query ? `?${query}` : ""}`

    // Abort after 30s for products list
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000)
    try {
      const res = await fetch(href, {
        method: "GET",
        headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`API Error ${res.status}: ${text}`)
      }
      return res.json()
    } catch (err: any) {
      if (err?.name === "AbortError") throw new Error("Yêu cầu quá thời gian chờ (timeout)")
      if (err instanceof TypeError && err.message.includes("fetch")) {
        throw new Error("Không thể kết nối server. Kiểm tra VITE_API_BASE_URL hoặc proxy dev.")
      }
      throw err
    }
  },
  async generate(params: { productId: string; baseImageBase64: string; baseImageMime: string }): Promise<AiPhotoGenerateResponse> {
    const base = (API_BASE_URL as string).replace(/\/$/, "")
    const href = base ? `${base}/api/v1/aiPhoto/generate` : `/api/v1/aiPhoto/generate`

    const form = new FormData()
    form.append("productId", params.productId)
    form.append("baseImageBase64", params.baseImageBase64)
    form.append("baseImageMime", params.baseImageMime)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000)
    try {
      const res = await fetch(href, {
        method: "POST",
        body: form,
        headers: { "ngrok-skip-browser-warning": "true" },
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`API Error ${res.status}: ${text}`)
      }
      return res.json()
    } catch (err: any) {
      if (err?.name === "AbortError") throw new Error("Yêu cầu quá thời gian chờ (timeout)")
      if (err instanceof TypeError && err.message.includes("fetch")) {
        throw new Error("Không thể kết nối server. Kiểm tra VITE_API_BASE_URL hoặc proxy dev.")
      }
      throw err
    }
  },
  async createGenerateJob(params: {
    productId: string
    file?: File
    baseImageBase64?: string
    baseImageMime?: string
  }): Promise<AiPhotoCreateJobResponse> {
    const base = (API_BASE_URL as string).replace(/\/$/, "")
    const href = base ? `${base}/api/v1/aiPhoto/generate` : `/api/v1/aiPhoto/generate`

    const form = new FormData()
    form.append("productId", params.productId)
    if (params.file) {
      form.append("file", params.file)
    } else {
      if (params.baseImageBase64) form.append("baseImageBase64", params.baseImageBase64)
      if (params.baseImageMime) form.append("baseImageMime", params.baseImageMime)
    }

    // Creation should be quick; 60s
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 60000)
    try {
      const res = await fetch(href, {
        method: "POST",
        body: form,
        headers: { "ngrok-skip-browser-warning": "true" },
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`API Error ${res.status}: ${text}`)
      }
      return res.json()
    } catch (err: any) {
      if (err?.name === "AbortError") throw new Error("Yêu cầu quá thời gian chờ (timeout)")
      if (err instanceof TypeError && err.message.includes("fetch")) {
        throw new Error("Không thể kết nối server. Kiểm tra VITE_API_BASE_URL hoặc proxy dev.")
      }
      throw err
    }
  },
  async getGenerateJob(jobId: string): Promise<AiPhotoGenerateJob> {
    const base = (API_BASE_URL as string).replace(/\/$/, "")
    const href = base ? `${base}/api/v1/aiPhoto/generate/jobs/${jobId}` : `/api/v1/aiPhoto/generate/jobs/${jobId}`

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000)
    try {
      const res = await fetch(href, {
        method: "GET",
        headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`API Error ${res.status}: ${text}`)
      }
      return res.json()
    } catch (err: any) {
      if (err?.name === "AbortError") throw new Error("Yêu cầu quá thời gian chờ (timeout)")
      if (err instanceof TypeError && err.message.includes("fetch")) {
        throw new Error("Không thể kết nối server. Kiểm tra VITE_API_BASE_URL hoặc proxy dev.")
      }
      throw err
    }
  },
}
