-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "instruction" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "PhotoAnalysis" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "address" TEXT,
    "capturedAt" TIMESTAMP(3),
    "gpsLat" DECIMAL(9,6),
    "gpsLng" DECIMAL(9,6),
    "rawJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PhotoAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PhotoAnalysis_productId_idx" ON "PhotoAnalysis"("productId");

-- CreateIndex
CREATE INDEX "PhotoAnalysis_createdAt_idx" ON "PhotoAnalysis"("createdAt");

-- AddForeignKey
ALTER TABLE "PhotoAnalysis" ADD CONSTRAINT "PhotoAnalysis_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
