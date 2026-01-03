import { z } from 'zod';

export const productCreateInput = z.object({
  name: z.string().min(1),
  categoryId: z.string().uuid(),
  imageUrl: z.string().url()
});
export const productCreateOutput = z.object({
  id: z.string().uuid(),
  name: z.string(),
  categoryId: z.string().uuid(),
  imageUrl: z.string().url(),
  createdAt: z.string()
});

export const productUpdateInput = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).optional(),
  categoryId: z.string().uuid().optional(),
  imageUrl: z.string().url().optional()
});
export const productUpdateOutput = z.object({
  id: z.string().uuid(),
  name: z.string(),
  categoryId: z.string().uuid(),
  imageUrl: z.string().url(),
  updatedAt: z.string()
});

export const productDeleteInput = z.object({ id: z.string().uuid() });
export const productDeleteOutput = z.object({ deleted: z.literal(true) });

export const productListByCategoryInput = z.object({
  categoryId: z.string().uuid(),
  limit: z.number().int().positive().max(100).default(20),
  cursor: z.string().uuid().optional()
});
export const productListByCategoryOutput = z.object({
  items: z.array(z.object({
    id: z.string().uuid(),
    name: z.string(),
    imageUrl: z.string().url(),
    categoryId: z.string().uuid()
  })),
  nextCursor: z.string().uuid().optional()
});
