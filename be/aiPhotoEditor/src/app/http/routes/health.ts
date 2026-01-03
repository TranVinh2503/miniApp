import { Router, type Request, type Response } from 'express';
import { healthCheckDb } from '../../../infra/persistence/pgClient.js';

export const healthRouter = Router();

healthRouter.get('/live', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

healthRouter.get('/ready', async (_req: Request, res: Response) => {
  const db = await healthCheckDb();
  if (db) {
    return res.status(200).json({ status: 'ok', checks: { db: true } });
  }
  return res.status(503).json({ status: 'degraded', checks: { db: false } });
});
