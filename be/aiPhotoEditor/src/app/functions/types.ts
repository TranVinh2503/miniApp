import type { ZodSchema, ZodTypeAny } from 'zod';

export type FunctionName = string;
export type FunctionVersion = string; // e.g., 'v1'

export interface InvocationContext {
  correlationId?: string;
}

export interface InvocationRequest<P = unknown> {
  name: FunctionName;
  version: FunctionVersion;
  payload: P;
  context?: InvocationContext;
}

export interface InvocationSuccess<R = unknown> {
  ok: true;
  data: R;
  correlationId?: string;
}

export interface InvocationError {
  ok: false;
  error: { code: string; message: string };
  correlationId?: string;
}

export type InvocationResult<R = unknown> = InvocationSuccess<R> | InvocationError;

export type Handler<P, R> = (input: P, ctx: InvocationContext) => Promise<R> | R;

export interface FunctionDef<P, R> {
  name: FunctionName;
  version: FunctionVersion;
  inputSchema: ZodSchema<P> | ZodTypeAny;
  outputSchema: ZodSchema<R> | ZodTypeAny;
  handler: Handler<P, R>;
  // optional description/metadata if needed in future
}
