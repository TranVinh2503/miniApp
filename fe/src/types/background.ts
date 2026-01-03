export interface Background {
  backgroundID: string
  backgroundURL: string
}

export interface BackgroundResponse {
  results: Background[]
  state: string
}
