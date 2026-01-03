import { baseUrl, getApiUrl } from '../config/env'

export type UploadResult = { url: string }

function getToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
}

/**
 * Upload logo file to backend and return its public URL.
 * Usage:
 *   const { url } = await uploadLogo(file)
 */
export async function uploadLogo(file: File): Promise<UploadResult> {
  // Optional dev fallback when no baseUrl configured
  if (!baseUrl) {
    // Simulate upload success and return a blob URL (for local preview usage only)
    const blobUrl = URL.createObjectURL(file)
    return { url: blobUrl }
  }

  const fd = new FormData()
  fd.append('file', file)

  const res = await fetch(getApiUrl('/api/v1/assets/upload'), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: getToken() ? `Bearer ${getToken()}` : '',
      'ngrok-skip-browser-warning': 'true',
    },
    body: fd,
  })

  if (!res.ok) {
    throw new Error(`Upload failed: HTTP ${res.status}`)
  }

  const data = (await res.json()) as UploadResult
  if (!data?.url) {
    throw new Error('Upload failed: missing url in response')
  }
  return data
}

/**
 * Convenience helper for Blobs/ArrayBuffers when you have no File instance.
 */
export async function uploadLogoBlob(blob: Blob, filename = 'logo.png'): Promise<UploadResult> {
  const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' })
  return uploadLogo(file)
}
