import type { Category } from '../entities/category.js';
import type { CategoryRepository } from '../repositories/categoryRepository.js';
import type { ProductRepository } from '../repositories/productRepository.js';
import { AppError } from '../../shared/errors.js';

export class CategoryService {
  constructor(
    private readonly categoryRepo: CategoryRepository,
    private readonly productRepo: ProductRepository
  ) {}

  async create(input: { name: string; prompt: string; instruction: string }): Promise<Category> {
    return this.categoryRepo.create(input);
  }

  async update(input: { id: string; name?: string; prompt?: string; instruction?: string }): Promise<Category> {
    const updated = await this.categoryRepo.update(input);
    if (!updated) throw new AppError('NOT_FOUND', 'Category not found');
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const productCount = await this.categoryRepo.countProducts(id);
    if (productCount > 0) throw new AppError('CONFLICT', 'CATEGORY_HAS_PRODUCTS');
    const ok = await this.categoryRepo.delete(id);
    if (!ok) throw new AppError('NOT_FOUND', 'Category not found');
    return true;
  }

  async list(input: { q?: string; limit: number; cursor?: string }): Promise<{ items: Array<Pick<Category, 'id' | 'name' | 'prompt' | 'instruction'>>; nextCursor?: string }> {
    return this.categoryRepo.list(input);
  }
}
