import { type Request, type Response, type NextFunction } from 'express';
import { randomUUID } from 'crypto';

export const CORRELATION_ID_HEADER = 'x-correlation-id';

export function correlationId(req: Request, res: Response, next: NextFunction) {
  const incoming = req.header(CORRELATION_ID_HEADER);
  const id = incoming && incoming.trim() !== '' ? incoming : randomUUID();
  // attach to request for downstream usage
  (req as any).correlationId = id;
  res.setHeader(CORRELATION_ID_HEADER, id);
  next();
}
