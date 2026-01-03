import { type Request, type Response, type NextFunction } from 'express';
import { logger } from '../../../infra/observability/logger.js';

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
  const status = typeof err?.status === 'number' ? err.status : 500;
  const code = typeof err?.code === 'string' ? err.code : 'INTERNAL_ERROR';
  const message = typeof err?.message === 'string' ? err.message : 'Internal Server Error';

  logger.error({ err, path: req.path, correlationId: (req as any).correlationId }, 'request error');

  res.status(status).json({
    error: {
      code,
      message,
      correlationId: (req as any).correlationId
    }
  });
}
