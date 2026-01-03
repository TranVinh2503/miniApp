export type JobStatus = 'pending' | 'processing' | 'done' | 'error';

export interface GenerateJobInput {
  productId: string;
  // Exactly one of the following sources must be provided at enqueue time
  file?: { base64: string; mimeType: string };
  baseImageBase64?: string;
  baseImageMime?: string; // or mimeType
}

export interface GenerateJobResult {
  instruction: string;
  promptComposed: string;
  imageBase64: string;
  mimeType: string;
}

export interface JobRecord<TInput, TResult> {
  id: string;
  status: JobStatus;
  input: TInput;
  createdAt: number;
  updatedAt: number;
  error?: string;
  result?: TResult;
}
