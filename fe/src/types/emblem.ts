export interface Emblem {
  uid: string
  type: string
  category: string
  url: string
  slogan?: string
}

export interface EmblemSearchParams {
  keyword: string[]
}

export interface EmblemSearchResponse {
  results: Emblem[]
  state: string
}

export interface AILogoRequest {
  session_id: string
  count: number
  prompt: string
}

export interface AILogoResponse {
  uid: string
  url: string
  prompt_used: string
}

export interface EmblemVariant {
  variantID: string
  url: string
  name: string
}

export interface EmblemVariantResponse {
  emblemId: string
  results: EmblemVariant[]
  state: string
}
