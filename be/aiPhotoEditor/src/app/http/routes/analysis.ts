import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { container } from '../../../infra/config/container.js';

export const analysisRouter = Router();

const listQuery = z.object({
  limit: z.coerce.number().int().positive().max(100).optional(),
  cursor: z.string().uuid().optional()
});

function mapError(err: any) {
  if (err instanceof z.ZodError) return 400;
  const code = (err as any)?.code as string | undefined;
  if (code === 'NOT_FOUND') return 404;
  return (err as any)?.status ?? 500;
}

analysisRouter.get('/by-product/:productId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = listQuery.parse(req.query);
    const productId = z.string().uuid().parse(req.params.productId);
    const { items, nextCursor } = await container.photoAnalysisRepo.listByProduct({ productId, limit: q.limit ?? 20, cursor: q.cursor });
    return res.status(200).json({ items, nextCursor });
  } catch (err) {
    (err as any).status = mapError(err);
    return next(err);
  }
});
