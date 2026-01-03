import { GoogleGenAI } from '@google/genai';

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    throw Object.assign(new Error('GEMINI_API_KEY is required'), { code: 'CONFIG_ERROR' });
  }
  return new GoogleGenAI({ apiKey });
}
