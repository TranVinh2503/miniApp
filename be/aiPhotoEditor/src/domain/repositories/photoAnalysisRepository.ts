import type { PhotoAnalysis } from '../entities/photoAnalysis.js';

export interface PhotoAnalysisRepository {
  create(input: {
    productId: string;
    imageUrl: string;
    description: string;
    address?: string | null;
    capturedAt?: Date | null;
    gpsLat?: number | null;
    gpsLng?: number | null;
    rawJson?: unknown;
  }): Promise<PhotoAnalysis>;

  listByProduct(input: { productId: string; limit: number; cursor?: string }): Promise<{
    items: Array<PhotoAnalysis>;
    nextCursor?: string;
  }>;
}
