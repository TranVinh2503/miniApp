import type { Handler } from '../types.js';
import { container } from '../../../infra/config/container.js';
import type { z } from 'zod';
import {
  productCreateInput,
  productCreateOutput,
  productUpdateInput,
  productUpdateOutput,
  productDeleteInput,
  productDeleteOutput,
  productListByCategoryInput,
  productListByCategoryOutput
} from '../schemas/product.js';

export const productCreateHandler: Handler<z.infer<typeof productCreateInput>, z.infer<typeof productCreateOutput>> = async (input) => {
  const p = await container.productService.create({ name: input.name, categoryId: input.categoryId, imageUrl: input.imageUrl });
  return {
    id: p.id,
    name: p.name,
    categoryId: p.categoryId,
    imageUrl: p.imageUrl,
    createdAt: p.createdAt.toISOString()
  };
};

export const productUpdateHandler: Handler<z.infer<typeof productUpdateInput>, z.infer<typeof productUpdateOutput>> = async (input) => {
  const p = await container.productService.update({ id: input.id, name: input.name, categoryId: input.categoryId, imageUrl: input.imageUrl });
  return {
    id: p.id,
    name: p.name,
    categoryId: p.categoryId,
    imageUrl: p.imageUrl,
    updatedAt: p.updatedAt.toISOString()
  };
};

export const productDeleteHandler: Handler<z.infer<typeof productDeleteInput>, z.infer<typeof productDeleteOutput>> = async (input) => {
  await container.productService.delete(input.id);
  return { deleted: true };
};

export const productListByCategoryHandler: Handler<z.infer<typeof productListByCategoryInput>, z.infer<typeof productListByCategoryOutput>> = async (input) => {
  const { items, nextCursor } = await container.productService.listByCategory({ categoryId: input.categoryId, limit: input.limit, cursor: input.cursor });
  return {
    items: items.map((p: { id: string; name: string; imageUrl: string; categoryId: string }) => ({ id: p.id, name: p.name, imageUrl: p.imageUrl, categoryId: p.categoryId })),
    nextCursor
  };
};
