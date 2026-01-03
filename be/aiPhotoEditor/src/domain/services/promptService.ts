import type { PhotoAnalysis } from '../entities/photoAnalysis.js';
import { getGeminiClient } from '../../infra/ai/geminiClient.js';

export class PromptService {
  async compose(categoryPrompt: string, analysis: Pick<PhotoAnalysis, 'description' | 'address' | 'capturedAt' | 'gpsLat' | 'gpsLng'>): Promise<string> {
    const fallback = () => {
      const parts: string[] = [];
      if (categoryPrompt) parts.push(categoryPrompt);
      if (analysis.description) parts.push(`Ảnh mô tả: ${analysis.description}`);
      if (analysis.address) parts.push(`Địa chỉ: ${analysis.address}`);
      if (analysis.capturedAt) parts.push(`Thời gian: ${analysis.capturedAt.toISOString()}`);
      if (analysis.gpsLat != null && analysis.gpsLng != null) parts.push(`GPS: ${analysis.gpsLat},${analysis.gpsLng}`);
      parts.push('Hãy tạo prompt ghép ảnh sample vào ảnh base một cách tự nhiên, giữ nguyên bối cảnh, ánh sáng và phối cảnh.');
      return parts.join('\n');
    };

    try {
      const ai = getGeminiClient() as any;
      const model = 'gemini-flash-latest';
      const analysisText = [
        analysis.description ? `Mô tả ảnh: ${analysis.description}` : undefined,
        analysis.address ? `Địa chỉ: ${analysis.address}` : undefined,
        analysis.capturedAt ? `Thời gian: ${analysis.capturedAt.toISOString()}` : undefined,
        analysis.gpsLat != null && analysis.gpsLng != null ? `GPS: ${analysis.gpsLat},${analysis.gpsLng}` : undefined
      ].filter(Boolean).join('\n');
      const systemInstruction = [
        'Bạn là AI tạo prompt để ghép ảnh sample lên ảnh base một cách tự nhiên.',
        'Yêu cầu: giữ nguyên bối cảnh, ánh sáng, phối cảnh, tỉ lệ; tránh phá vỡ chi tiết thật trong base.',
        'Viết ra PROMPT RÕ RÀNG cho mô hình tạo ảnh, tập trung vào hợp nhất vật thể sample vào base.'
      ].join('\n');

      const contents = [
        {
          role: 'user',
          parts: [
            { text: systemInstruction },
            { text: `Prompt category (tham khảo):\n${categoryPrompt || ''}` },
            { text: `Phân tích ảnh base:\n${analysisText || '(trống)'}` },
            { text: 'Hãy xuất duy nhất nội dung PROMPT ghép ảnh (không kèm giải thích).' }
          ]
        }
      ];
      const response = await ai.models.generateContent({ model, contents });
      const text = response?.outputText?.() ?? response?.text ?? '';
      return (text && typeof text === 'string') ? text.trim() : fallback();
    } catch {
      return fallback();
    }
  }
}
