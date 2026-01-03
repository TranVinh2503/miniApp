export interface JobComponents {
  emblem: {
    id: string
    variant: string
    variantURL: string
  }
  layout: {
    layoutID: string
    layoutURL: string
    components: Record<string, unknown>
  }
}

export interface JobComponentsAI {
  emblem: Array<{
    id: string
    variantURL: string
  }>
  layout: {
    layoutID: string
    layoutURL: string
    components: Record<string, unknown>
  }
}

export interface JobResponse {
  sessionID: string
  jobID: string
  status: string
  mode?: string
  components: JobComponents | JobComponentsAI
}

export interface CreateJobRequest {
  sessionID: string
  mode: "AI" | "default"
}

export interface LayoutComponent {
  value?: string
  color?: string
  type?: string
  // SVG attributes (x, y, width, height, transform, etc.)
  [key: string]: any
}

export interface UpdateJobComponents {
  emblem: {
    id: string
    variant: string
    variantURL: string
  }
  layout?: {
    layoutID: string
    sourceCode?: string
    layoutURL: string
  }
  // Cho phép đặt sourceCode ở cấp components khi export
  sourceCode?: string
}

export interface UpdateJobRequest {
  sessionID: string
  jobID: string
  components: UpdateJobComponents
  status: string
}

export interface UpdateJobResponse extends JobResponse {
  sourceCode?: string
}

export interface ExportJobRequest {
  jobID: string
  format?: "png" | "pdf"
}

export interface ExportJobResponse {
  jobID: string
  results: {
    png: string
    pdf: string
  }
}
