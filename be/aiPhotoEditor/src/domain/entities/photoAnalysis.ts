export interface PhotoAnalysis {
  id: string;
  productId: string;
  imageUrl: string;
  description: string;
  address?: string | null;
  capturedAt?: Date | null;
  gpsLat?: number | null;
  gpsLng?: number | null;
  rawJson?: unknown;
  createdAt: Date;
  updatedAt: Date;
}
