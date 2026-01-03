import { Router, type Request, type Response, type NextFunction } from 'express';
import { container } from '../../../infra/config/container.js';
import { z } from 'zod';

export const productRouter = Router();

const createBody = z.object({ name: z.string().min(1), categoryId: z.string().uuid(), imageUrl: z.string().url() });
const updateBody = z.object({ name: z.string().min(1).optional(), categoryId: z.string().uuid().optional(), imageUrl: z.string().url().optional() });
const listQuery = z.object({ limit: z.coerce.number().int().positive().max(100).optional(), cursor: z.string().uuid().optional() });

function mapError(err: any) {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as any).code as string;
    if (code === 'NOT_FOUND') return 404;
    if (code === 'CONFLICT') return 409;
  }
  if (err instanceof z.ZodError) return 400;
  return 500;
}

productRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = createBody.parse(req.body);
    const p = await container.productService.create({ name: body.name, categoryId: body.categoryId, imageUrl: body.imageUrl });
    return res.status(201).json({ id: p.id, name: p.name, categoryId: p.categoryId, imageUrl: p.imageUrl, createdAt: p.createdAt });
  } catch (err) {
    (err as any).status = mapError(err);
    return next(err);
  }
});

productRouter.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = updateBody.parse(req.body);
    const id = z.string().uuid().parse(req.params.id);
    const p = await container.productService.update({ id, name: body.name, categoryId: body.categoryId, imageUrl: body.imageUrl });
    return res.status(200).json({ id: p.id, name: p.name, categoryId: p.categoryId, imageUrl: p.imageUrl, updatedAt: p.updatedAt });
  } catch (err) {
    (err as any).status = mapError(err);
    return next(err);
  }
});

productRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    await container.productService.delete(id);
    return res.status(200).json({ deleted: true });
  } catch (err) {
    (err as any).status = mapError(err);
    return next(err);
  }
});

productRouter.get('/by-category/:categoryId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = listQuery.parse(req.query);
    const categoryId = z.string().uuid().parse(req.params.categoryId);
    const { items, nextCursor } = await container.productService.listByCategory({ categoryId, limit: q.limit ?? 20, cursor: q.cursor });
    return res.status(200).json({ items, nextCursor });
  } catch (err) {
    (err as any).status = mapError(err);
    return next(err);
  }
});
