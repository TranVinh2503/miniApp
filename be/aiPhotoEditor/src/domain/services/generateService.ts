import { getGeminiClient } from '../../infra/ai/geminiClient.js';
import type { PhotoAnalysis } from '../entities/photoAnalysis.js';
import { AppError } from '../../shared/errors.js';

export class GenerateService {
  async analyzeImage(params: { baseImageBase64: string; mimeType: string }): Promise<Pick<PhotoAnalysis, 'description' | 'address' | 'capturedAt' | 'gpsLat' | 'gpsLng'>> {
    const ai = getGeminiClient() as any;
    const model = 'gemini-flash-latest';
    try {
      // Build contents for analysis
      const contents = [
        {
          role: 'user',
          parts: [
            { inlineData: { data: params.baseImageBase64, mimeType: params.mimeType } },
            { text: 'Hãy mô tả chi tiết bức ảnh. Nếu có, trích xuất thêm: địa chỉ, thời gian chụp (ISO8601), và GPS lat/lng. Trả kết quả ở JSON có keys: description, address, capturedAt, gpsLat, gpsLng.' }
          ]
        }
      ];
      const response = await ai.models.generateContent({ model, contents });
      const text = response?.outputText?.() ?? response?.text ?? JSON.stringify(response);
      // Attempt to parse JSON from response text
      let description = '';
      let address: string | null = null;
      let capturedAt: Date | null = null;
      let gpsLat: number | null = null;
      let gpsLng: number | null = null;
      try {
        const m = text.match(/\{[\s\S]*\}/);
        if (m) {
          const obj = JSON.parse(m[0]);
          description = obj.description ?? '';
          address = obj.address ?? null;
          capturedAt = obj.capturedAt ? new Date(obj.capturedAt) : null;
          gpsLat = obj.gpsLat != null ? Number(obj.gpsLat) : null;
          gpsLng = obj.gpsLng != null ? Number(obj.gpsLng) : null;
        } else {
          description = text;
        }
      } catch {
        description = text;
      }
      return { description, address, capturedAt, gpsLat, gpsLng };
    } catch (err: any) {
      throw new AppError('AI_ERROR', err?.message || 'Analyze image failed');
    }
  }

  async generateMergedImage(params: { baseImageBase64: string; baseImageMime: string; sampleImageBase64: string; sampleImageMime: string; prompt: string }): Promise<{ imageBase64: string; mimeType: string }> {
    const ai = getGeminiClient() as any;
    const model = 'gemini-2.5-flash-image';
    try {
      const contents = [
        {
          role: 'user',
          parts: [
            { inlineData: { data: params.baseImageBase64, mimeType: params.baseImageMime } },
            { inlineData: { data: params.sampleImageBase64, mimeType: params.sampleImageMime } },
            { text: `${params.prompt}\n\nOnly return IMAGE. No TEXT. Output exactly one image.` }
          ]
        }
      ];
      const config = {
        temperature: 0.3,
        responseModalities: [
          'IMAGE',
        ],
        imageConfig: {
          aspectRatio: '3:4',
        },
      };
      const response = await ai.models.generateContent({ model, config, contents });
      // Try to read image inline data
      const cands = response?.candidates || [];
      for (const c of cands) {
        const parts = c?.content?.parts || [];
        for (const p of parts) {
          if (p?.inlineData?.data) {
            return { imageBase64: p.inlineData.data, mimeType: p.inlineData.mimeType || 'image/png' };
          }
        }
      }
      const contentsRetry = [
        {
          role: 'user',
          parts: [
            { inlineData: { data: params.baseImageBase64, mimeType: params.baseImageMime } },
            { inlineData: { data: params.sampleImageBase64, mimeType: params.sampleImageMime } },
            { text: `${params.prompt}\n\nSTRICT: RETURN IMAGE ONLY. DO NOT RETURN ANY TEXT. ONE IMAGE OUTPUT.` }
          ]
        }
      ];
      const response2 = await ai.models.generateContent({ model, config, contents: contentsRetry });
      const cands2 = response2?.candidates || [];
      for (const c of cands2) {
        const parts = c?.content?.parts || [];
        for (const p of parts) {
          if (p?.inlineData?.data) {
            return { imageBase64: p.inlineData.data, mimeType: p.inlineData.mimeType || 'image/png' };
          }
        }
      }
      const text2 = response2?.outputText?.() ?? response2?.text ?? '';
      throw new AppError('AI_ERROR', text2 || 'No image returned');
    } catch (err: any) {
      throw new AppError('AI_ERROR', err?.message || 'Generate image failed');
    }
  }
}
