import { z } from 'zod';
import { getFunctionDef } from './registry.js';
import type { InvocationRequest, InvocationResult } from './types.js';
import { logger } from '../../infra/observability/logger.js';

export async function dispatch(req: InvocationRequest): Promise<InvocationResult> {
  const correlationId = req.context?.correlationId;
  try {
    const def = getFunctionDef(req.name, req.version);
    if (!def) {
      return { ok: false, error: { code: 'FUNCTION_NOT_FOUND', message: `Function ${req.name}@${req.version} not found` }, correlationId };
    }
    const validInput = def.inputSchema.parse(req.payload);
    const result = await def.handler(validInput, { correlationId });
    const validOutput = def.outputSchema.parse(result);
    return { ok: true, data: validOutput, correlationId };
  } catch (err) {
    logger.error({ err, name: req.name, version: req.version, correlationId }, 'dispatch error');
    let message = 'Unhandled error';
    if (err instanceof z.ZodError) {
      message = err.message;
      return { ok: false, error: { code: 'VALIDATION_ERROR', message }, correlationId };
    }
    if (err && typeof err === 'object' && 'code' in err && typeof (err as any).code === 'string') {
      message = (err as any).message || message;
      return { ok: false, error: { code: (err as any).code, message }, correlationId };
    }
    if (err instanceof Error) message = err.message;
    return { ok: false, error: { code: 'INTERNAL_ERROR', message }, correlationId };
  }
}
