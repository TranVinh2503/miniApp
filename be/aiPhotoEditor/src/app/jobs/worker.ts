import { jobQueue } from './queue.js';
import type { GenerateJobInput, GenerateJobResult } from './types.js';
import { container } from '../../infra/config/container.js';
import { AppError } from '../../shared/errors.js';
import { fetchUrlToBase64 } from '../../infra/utils/fetchToBase64.js';

async function processOne(recId: string, input: GenerateJobInput): Promise<GenerateJobResult> {
  // 1) Load product & category
  const product = await container.productRepo.getById(input.productId);
  if (!product) throw new AppError('NOT_FOUND', 'Product not found');
  const category = await container.categoryRepo.getById(product.categoryId);
  if (!category) throw new AppError('NOT_FOUND', 'Category not found');

  // 2) Build base from input
  let base: { base64: string; mimeType: string } | undefined;
  if (input.file) base = input.file;
  else if (input.baseImageBase64 && (input.baseImageMime || (input as any).mimeType)) {
    base = { base64: input.baseImageBase64, mimeType: (input.baseImageMime || (input as any).mimeType) as string };
  }
  if (!base) throw new AppError('VALIDATION_ERROR', 'Missing base image payload');
  const baseOriginalUrl = `data:${base.mimeType};base64,${base.base64}`;

  // 3) Analyze base image via Gemini
  const analysisCore = await container.generateService.analyzeImage({ baseImageBase64: base.base64, mimeType: base.mimeType });

  // 4) Persist PhotoAnalysis
  await container.photoAnalysisService.create({
    productId: product.id,
    imageUrl: baseOriginalUrl,
    description: analysisCore.description,
    address: analysisCore.address ?? null,
    capturedAt: analysisCore.capturedAt ?? null,
    gpsLat: analysisCore.gpsLat ?? null,
    gpsLng: analysisCore.gpsLng ?? null,
    rawJson: undefined
  });

  // 5) Compose prompt via AI
  const promptComposed = await container.promptService.compose(category.prompt, analysisCore);

  // 6) Read sample image
  const sample = await fetchUrlToBase64(product.imageUrl);

  // 7) Generate merged image
  const generated = await container.generateService.generateMergedImage({
    baseImageBase64: base.base64,
    baseImageMime: base.mimeType,
    sampleImageBase64: sample.base64,
    sampleImageMime: sample.mimeType,
    prompt: promptComposed
  });

  return {
    instruction: category.instruction,
    promptComposed,
    imageBase64: generated.imageBase64,
    mimeType: generated.mimeType
  };
}

let started = false;
export function startJobWorker() {
  if (started) return;
  started = true;
  const tick = async () => {
    const rec = jobQueue.next();
    if (!rec) return;
    try {
      const result = await processOne(rec.id, rec.input);
      jobQueue.update(rec.id, { status: 'done', result });
    } catch (err: any) {
      jobQueue.update(rec.id, { status: 'error', error: err?.message || String(err) });
    }
  };
  setInterval(() => { void tick(); }, 250);
}
