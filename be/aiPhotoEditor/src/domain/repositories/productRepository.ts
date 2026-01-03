import type { Product } from '../entities/product.js';

export interface ProductRepository {
  create(input: { name: string; categoryId: string; imageUrl: string }): Promise<Product>;
  update(input: { id: string; name?: string; categoryId?: string; imageUrl?: string }): Promise<Product | null>;
  delete(id: string): Promise<boolean>; // false if not found
  listByCategory(input: { categoryId: string; limit: number; cursor?: string }): Promise<{ items: Array<Pick<Product, 'id' | 'name' | 'imageUrl' | 'categoryId'>>; nextCursor?: string }>;
  existsCategory(categoryId: string): Promise<boolean>;
  getById(id: string): Promise<Product | null>;
}
