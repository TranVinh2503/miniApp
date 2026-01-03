import type {
  CreateJobRequest,
  JobResponse,
  UpdateJobRequest,
  UpdateJobResponse,
  ExportJobRequest,
  ExportJobResponse,
} from "../types/job"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

export const createJob = async (request: CreateJobRequest): Promise<JobResponse> => {
  console.log("[v0] Creating job with request:", request)
  console.log("[v0] API URL:", `${API_BASE_URL}/api/v1/logo/job/init`)

  const response = await fetch(`${API_BASE_URL}/api/v1/logo/job/init`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  })

  console.log("[v0] Job creation response status:", response.status)

  if (!response.ok) {
    const errorText = await response.text()
    console.error("[v0] Job creation error response:", errorText)
    throw new Error(`Failed to create job: ${response.status} ${response.statusText}`)
  }

  const data = await response.json()
  console.log("[v0] Job created successfully:", data)

  return data
}

export const updateJob = async (request: UpdateJobRequest): Promise<UpdateJobResponse> => {
  console.log("[v0] Updating job with request:", request)
  console.log("[v0] API URL:", `${API_BASE_URL}/api/v1/logo/job`)

  const response = await fetch(`${API_BASE_URL}/api/v1/logo/job`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  })

  console.log("[v0] Job update response status:", response.status)

  if (!response.ok) {
    const errorText = await response.text()
    console.error("[v0] Job update error response:", errorText)
    throw new Error(`Failed to update job: ${response.status} ${response.statusText}`)
  }

  const data = await response.json()
  console.log("[v0] Job updated successfully:", data)

  return data
}

export const exportJob = async (request: ExportJobRequest): Promise<ExportJobResponse> => {
  console.log("[v0] Exporting job with request:", request)
  console.log("[v0] API URL:", `${API_BASE_URL}/api/v1/logo/job/export`)

  const response = await fetch(`${API_BASE_URL}/api/v1/logo/job/export`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  })

  console.log("[v0] Job export response status:", response.status)

  if (!response.ok) {
    const errorText = await response.text()
    console.error("[v0] Job export error response:", errorText)
    throw new Error(`Failed to export job: ${response.status} ${response.statusText}`)
  }

  const data = await response.json()
  console.log("[v0] Job exported successfully:", data)

  return data
}
