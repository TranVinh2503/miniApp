import { z } from 'zod';

export const categoryCreateInput = z.object({
  name: z.string().min(1),
  prompt: z.string().default(""),
  instruction: z.string().default("")
});
export const categoryCreateOutput = z.object({
  id: z.string().uuid(),
  name: z.string(),
  prompt: z.string(),
  instruction: z.string(),
  createdAt: z.string()
});

export const categoryUpdateInput = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).optional(),
  prompt: z.string().optional(),
  instruction: z.string().optional()
});
export const categoryUpdateOutput = z.object({
  id: z.string().uuid(),
  name: z.string(),
  prompt: z.string(),
  instruction: z.string(),
  updatedAt: z.string()
});

export const categoryDeleteInput = z.object({ id: z.string().uuid() });
export const categoryDeleteOutput = z.object({ deleted: z.literal(true) });

export const categoryListInput = z.object({
  q: z.string().optional(),
  limit: z.number().int().positive().max(100).default(20),
  cursor: z.string().uuid().optional()
});
export const categoryListOutput = z.object({
  items: z.array(z.object({ id: z.string().uuid(), name: z.string(), prompt: z.string(), instruction: z.string() })),
  nextCursor: z.string().uuid().optional()
});
