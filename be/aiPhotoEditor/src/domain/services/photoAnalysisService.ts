import type { PhotoAnalysisRepository } from '../repositories/photoAnalysisRepository.js';
import type { PhotoAnalysis } from '../entities/photoAnalysis.js';

export class PhotoAnalysisService {
  constructor(private readonly repo: PhotoAnalysisRepository) {}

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
    return this.repo.create(input);
  }
}
