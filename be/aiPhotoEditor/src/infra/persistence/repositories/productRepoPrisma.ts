import type { PrismaClient } from '@prisma/client';
import type { ProductRepository } from '../../../domain/repositories/productRepository.js';
import type { Product } from '../../../domain/entities/product.js';

export class ProductPrismaRepository implements ProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(input: { name: string; categoryId: string; imageUrl: string }): Promise<Product> {
    const p = await this.prisma.product.create({ data: { name: input.name, categoryId: input.categoryId, imageUrl: input.imageUrl } });
    return p as unknown as Product;
  }

  async update(input: { id: string; name?: string; categoryId?: string; imageUrl?: string }): Promise<Product | null> {
    try {
      const p = await this.prisma.product.update({
        where: { id: input.id },
        data: { name: input.name, categoryId: input.categoryId, imageUrl: input.imageUrl }
      });
      return p as unknown as Product;
    } catch {
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.product.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  async listByCategory(input: { categoryId: string; limit: number; cursor?: string }): Promise<{ items: Array<Pick<Product, 'id' | 'name' | 'imageUrl' | 'categoryId'>>; nextCursor?: string }> {
    const take = Math.min(Math.max(input.limit ?? 20, 1), 100);
    const cursor = input.cursor ? { id: input.cursor } : undefined;
    const items = await this.prisma.product.findMany({
      where: { categoryId: input.categoryId },
      take: take + 1,
      cursor,
      skip: cursor ? 1 : 0,
      orderBy: { createdAt: 'desc' }
    });
    let nextCursor: string | undefined;
    if (items.length > take) {
      const next = items.pop()!;
      nextCursor = next.id;
    }
    return {
      items: items.map((p) => ({ id: p.id, name: p.name, imageUrl: p.imageUrl, categoryId: p.categoryId })),
      nextCursor
    };
  }

  async existsCategory(categoryId: string): Promise<boolean> {
    const count = await this.prisma.category.count({ where: { id: categoryId } });
    return count > 0;
  }

  async getById(id: string): Promise<Product | null> {
    const p = await this.prisma.product.findUnique({ where: { id } });
    return (p as unknown as Product) ?? null;
  }
}
