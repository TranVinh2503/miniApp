import { request } from 'undici';

export async function fetchUrlToBase64(url: string): Promise<{ base64: string; mimeType: string }> {
  const res = await request(url);
  if (res.statusCode < 200 || res.statusCode >= 300) {
    throw Object.assign(new Error(`Failed to fetch ${url}: ${res.statusCode}`), { code: 'FETCH_FAILED' });
  }
  const chunks: Buffer[] = [];
  for await (const chunk of res.body) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const buffer = Buffer.concat(chunks);
  const mimeType = res.headers['content-type']?.toString() || 'application/octet-stream';
  return { base64: buffer.toString('base64'), mimeType };
}
