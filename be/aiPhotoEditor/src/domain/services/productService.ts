import type { Product } from '../entities/product.js';
import type { ProductRepository } from '../repositories/productRepository.js';
import type { CategoryRepository } from '../repositories/categoryRepository.js';
import { AppError } from '../../shared/errors.js';

export class ProductService {
  constructor(
    private readonly productRepo: ProductRepository,
    private readonly categoryRepo: CategoryRepository
  ) {}

  async create(input: { name: string; categoryId: string; imageUrl: string }): Promise<Product> {
    const exists = await this.productRepo.existsCategory(input.categoryId);
    if (!exists) throw new AppError('NOT_FOUND', 'Category not found');
    return this.productRepo.create(input);
  }

  async update(input: { id: string; name?: string; categoryId?: string; imageUrl?: string }): Promise<Product> {
    if (input.categoryId) {
      const exists = await this.productRepo.existsCategory(input.categoryId);
      if (!exists) throw new AppError('NOT_FOUND', 'Category not found');
    }
    const updated = await this.productRepo.update(input);
    if (!updated) throw new AppError('NOT_FOUND', 'Product not found');
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const ok = await this.productRepo.delete(id);
    if (!ok) throw new AppError('NOT_FOUND', 'Product not found');
    return true;
  }

  async listByCategory(input: { categoryId: string; limit: number; cursor?: string }) {
    const exists = await this.productRepo.existsCategory(input.categoryId);
    if (!exists) throw new AppError('NOT_FOUND', 'Category not found');
    return this.productRepo.listByCategory(input);
  }
}
