import type { PrismaClient } from '@prisma/client';
import type { CategoryRepository } from '../../../domain/repositories/categoryRepository.js';
import type { Category } from '../../../domain/entities/category.js';

export class CategoryPrismaRepository implements CategoryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(input: { name: string; prompt: string; instruction: string }): Promise<Category> {
    const c = await this.prisma.category.create({ data: { name: input.name, prompt: input.prompt, instruction: input.instruction } });
    return c as unknown as Category;
  }

  async update(input: { id: string; name?: string; prompt?: string; instruction?: string }): Promise<Category | null> {
    try {
      const c = await this.prisma.category.update({
        where: { id: input.id },
        data: { name: input.name, prompt: input.prompt, instruction: input.instruction }
      });
      return c as unknown as Category;
    } catch {
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.category.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  async countProducts(id: string): Promise<number> {
    return this.prisma.product.count({ where: { categoryId: id } });
  }

  async list(input: { q?: string; limit: number; cursor?: string }): Promise<{ items: Array<Pick<Category, 'id' | 'name' | 'prompt' | 'instruction'>>; nextCursor?: string }> {
    const take = Math.min(Math.max(input.limit ?? 20, 1), 100);
    const cursor = input.cursor ? { id: input.cursor } : undefined;
    const where = input.q ? { name: { contains: input.q, mode: 'insensitive' as const } } : undefined;
    const items = await this.prisma.category.findMany({
      where,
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
      items: items.map((c) => ({ id: c.id, name: c.name, prompt: c.prompt, instruction: (c as any).instruction })),
      nextCursor
    };
  }

  async getById(id: string): Promise<Category | null> {
    const c = await this.prisma.category.findUnique({ where: { id } });
    return (c as unknown as Category) ?? null;
  }
}
