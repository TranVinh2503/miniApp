import { Router, type Request, type Response, type NextFunction } from 'express';
import { container } from '../../../infra/config/container.js';
import { z } from 'zod';

export const categoryRouter = Router();

const createBody = z.object({ name: z.string().min(1), prompt: z.string().default(''), instruction: z.string().default('') });
const updateBody = z.object({ name: z.string().min(1).optional(), prompt: z.string().optional(), instruction: z.string().optional() });
const listQuery = z.object({ q: z.string().optional(), limit: z.coerce.number().int().positive().max(100).optional(), cursor: z.string().uuid().optional() });

function mapError(err: any) {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as any).code as string;
    if (code === 'NOT_FOUND') return 404;
    if (code === 'CONFLICT') return 409;
  }
  if (err instanceof z.ZodError) return 400;
  return 500;
}

categoryRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = createBody.parse(req.body);
    const c = await container.categoryService.create({ name: body.name, prompt: body.prompt, instruction: body.instruction });
    return res.status(201).json({ id: c.id, name: c.name, prompt: c.prompt, instruction: c.instruction, createdAt: c.createdAt });
  } catch (err) {
    (err as any).status = mapError(err);
    return next(err);
  }
});

categoryRouter.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = updateBody.parse(req.body);
    const id = z.string().uuid().parse(req.params.id);
    const c = await container.categoryService.update({ id, name: body.name, prompt: body.prompt, instruction: body.instruction });
    return res.status(200).json({ id: c.id, name: c.name, prompt: c.prompt, instruction: c.instruction, updatedAt: c.updatedAt });
  } catch (err) {
    (err as any).status = mapError(err);
    return next(err);
  }
});

categoryRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    await container.categoryService.delete(id);
    return res.status(200).json({ deleted: true });
  } catch (err) {
    (err as any).status = mapError(err);
    return next(err);
  }
});

categoryRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = listQuery.parse(req.query);
    const { items, nextCursor } = await container.categoryService.list({ q: q.q, limit: q.limit ?? 20, cursor: q.cursor });
    return res.status(200).json({ items, nextCursor });
  } catch (err) {
    (err as any).status = mapError(err);
    return next(err);
  }
});
