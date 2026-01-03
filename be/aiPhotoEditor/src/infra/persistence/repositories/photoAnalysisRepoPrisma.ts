import type { PrismaClient } from '@prisma/client';
import type { PhotoAnalysisRepository } from '../../../domain/repositories/photoAnalysisRepository.js';
import type { PhotoAnalysis } from '../../../domain/entities/photoAnalysis.js';

export class PhotoAnalysisPrismaRepository implements PhotoAnalysisRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(input: {
    productId: string;
    imageUrl: string;
    description: string;
    address?: string | null;
    capturedAt?: Date | null;
    gpsLat?: number | null;
    gpsLng?: number | null;
    rawJson?: unknown;
  }): Promise<PhotoAnalysis> {
    const r = await this.prisma.photoAnalysis.create({
      data: {
        productId: input.productId,
        imageUrl: input.imageUrl,
        description: input.description,
        address: input.address ?? null,
        capturedAt: input.capturedAt ?? null,
        gpsLat: input.gpsLat as any,
        gpsLng: input.gpsLng as any,
        rawJson: input.rawJson as any
      }
    });
    return r as unknown as PhotoAnalysis;
  }

  async listByProduct(input: { productId: string; limit: number; cursor?: string }): Promise<{ items: Array<PhotoAnalysis>; nextCursor?: string }> {
    const take = Math.min(Math.max(input.limit ?? 20, 1), 100);
    const cursor = input.cursor ? { id: input.cursor } : undefined;
    const rows = await this.prisma.photoAnalysis.findMany({
      where: { productId: input.productId },
      take: take + 1,
      cursor,
      skip: cursor ? 1 : 0,
      orderBy: { createdAt: 'desc' },
    });
    let nextCursor: string | undefined;
    if (rows.length > take) {
      const next = rows.pop()!;
      nextCursor = next.id;
    }
    const items: Array<PhotoAnalysis> = rows.map((r: any) => ({
      id: r.id,
      productId: r.productId,
      imageUrl: r.imageUrl,
      description: r.description,
      address: r.address ?? null,
      capturedAt: r.capturedAt ?? null,
      gpsLat: r.gpsLat != null ? Number(r.gpsLat) : null,
      gpsLng: r.gpsLng != null ? Number(r.gpsLng) : null,
      rawJson: r.rawJson ?? null,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt
    }));
    return { items, nextCursor };
  }
}
