import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { AppError } from '../../../shared/errors.js';
import multer from 'multer';
import { jobQueue } from '../../jobs/queue.js';
import type { GenerateJobInput } from '../../jobs/types.js';

export const generateRouter = Router();
const upload = multer();

const productIdSchema = z.object({ productId: z.string().uuid() });

function statusFromError(err: any) {
  if (err instanceof z.ZodError) return 400;
  const code = (err as any)?.code as string | undefined;
  if (code === 'NOT_FOUND') return 404;
  if (code === 'AI_ERROR') return 502;
  if (code === 'VALIDATION_ERROR') return 400;
  return (err as any)?.status ?? 500;
}

generateRouter.post('/', upload.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = productIdSchema.parse(req.body) as any;
    const productId: string = body.productId;
    // Build minimal job input from multipart/form-data
    const jobInput: GenerateJobInput = { productId };
    if (req.file && req.file.buffer) {
      jobInput.file = {
        base64: Buffer.from(req.file.buffer).toString('base64'),
        mimeType: (req.file as any).mimetype || 'application/octet-stream'
      };
    } else {
      const baseImageBase64: string | undefined = (req.body as any).baseImageBase64;
      const baseImageMime: string | undefined = (req.body as any).baseImageMime || (req.body as any).mimeType;
      if (baseImageBase64 && baseImageMime) {
        jobInput.baseImageBase64 = baseImageBase64;
        jobInput.baseImageMime = baseImageMime;
      }
    }
    if (!jobInput.file && !(jobInput.baseImageBase64 && jobInput.baseImageMime)) {
      throw new AppError('VALIDATION_ERROR', 'Provide either file or baseImageBase64 + baseImageMime');
    }
    const jobId = jobQueue.enqueue(jobInput);
    return res.status(202).json({ jobId });
  } catch (err) {
    (err as any).status = statusFromError(err);
    return next(err);
  }
});

// GET /jobs/:id -> fetch job status/result
generateRouter.get('/jobs/:id', async (req: Request, res: Response) => {
  const id = req.params.id;
  const rec = jobQueue.get(id);
  if (!rec) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Job not found' } });
  const { status, error, result, createdAt, updatedAt } = rec as any;
  return res.status(200).json({ id, status, error, result, createdAt, updatedAt });
});
