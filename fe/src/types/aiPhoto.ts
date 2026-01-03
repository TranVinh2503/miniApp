export type AiPhotoCategory = {
  id: string
  name: string
  prompt: string
  instruction: string
}

export type AiPhotoCategoriesResponse = {
  items: AiPhotoCategory[]
  nextCursor?: string
}

export type AiPhotoProduct = {
  id: string
  name: string
  imageUrl: string
  categoryId: string
}

export type AiPhotoProductsResponse = {
  items: AiPhotoProduct[]
  nextCursor?: string
}

export type AiPhotoGenerateResponse = {
  instruction: string
  promptComposed: string
  imageBase64: string
  mimeType: string
}

export type AiPhotoGenerateJobStatus = "pending" | "processing" | "done" | "error"

export type AiPhotoGenerateJobResult = {
  instruction: string
  promptComposed: string
  imageBase64: string
  mimeType: string
}

export type AiPhotoGenerateJob = {
  id: string
  status: AiPhotoGenerateJobStatus
  error: string | null
  result?: AiPhotoGenerateJobResult
  createdAt: number
  updatedAt: number
}

export type AiPhotoCreateJobResponse = {
  jobId: string
}
