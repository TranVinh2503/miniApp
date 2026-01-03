import type { Category } from '../entities/category.js';

export interface CategoryRepository {
  create(input: { name: string; prompt: string; instruction: string }): Promise<Category>;
  update(input: { id: string; name?: string; prompt?: string; instruction?: string }): Promise<Category | null>;
  delete(id: string): Promise<boolean>; // false if not found
  countProducts(id: string): Promise<number>;
  list(input: { q?: string; limit: number; cursor?: string }): Promise<{ items: Array<Pick<Category, 'id' | 'name' | 'prompt' | 'instruction'>>; nextCursor?: string }>;
  getById(id: string): Promise<Category | null>;
}
