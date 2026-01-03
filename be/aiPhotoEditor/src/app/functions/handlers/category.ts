import type { Handler } from '../types.js';
import { container } from '../../../infra/config/container.js';
import type { z } from 'zod';
import {
  categoryCreateInput,
  categoryCreateOutput,
  categoryUpdateInput,
  categoryUpdateOutput,
  categoryDeleteInput,
  categoryDeleteOutput,
  categoryListInput,
  categoryListOutput
} from '../schemas/category.js';

export const categoryCreateHandler: Handler<z.infer<typeof categoryCreateInput>, z.infer<typeof categoryCreateOutput>> = async (input) => {
  const c = await container.categoryService.create({ name: input.name, prompt: input.prompt ?? '', instruction: input.instruction ?? '' });
  return {
    id: c.id,
    name: c.name,
    prompt: c.prompt,
    instruction: c.instruction,
    createdAt: c.createdAt.toISOString()
  };
};

export const categoryUpdateHandler: Handler<z.infer<typeof categoryUpdateInput>, z.infer<typeof categoryUpdateOutput>> = async (input) => {
  const c = await container.categoryService.update({ id: input.id, name: input.name, prompt: input.prompt, instruction: input.instruction });
  return {
    id: c.id,
    name: c.name,
    prompt: c.prompt,
    instruction: c.instruction,
    updatedAt: c.updatedAt.toISOString()
  };
};

export const categoryDeleteHandler: Handler<z.infer<typeof categoryDeleteInput>, z.infer<typeof categoryDeleteOutput>> = async (input) => {
  await container.categoryService.delete(input.id);
  return { deleted: true };
};

export const categoryListHandler: Handler<z.infer<typeof categoryListInput>, z.infer<typeof categoryListOutput>> = async (input) => {
  const { items, nextCursor } = await container.categoryService.list({ q: input.q, limit: input.limit, cursor: input.cursor });
  return {
    items: items.map((c) => ({ id: c.id, name: c.name, prompt: c.prompt, instruction: c.instruction })),
    nextCursor
  };
};
