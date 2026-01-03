import type { Express, Request, Response } from 'express';
import { SignJWT } from 'jose';
import { env } from '../config/env.js';

async function signToken(payload: Record<string, any>) {
  if (!env.sharedSecret) throw new Error('GATEWAY_SHARED_SECRET not configured');
  const secret = new TextEncoder().encode(env.sharedSecret);
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + env.tokenTtlSeconds;
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .sign(secret);
}

export function mountAuth(app: Express) {
  // Login: cấp token nếu đúng tài khoản admin
  app.post('/auth/login', async (req: Request, res: Response) => {
    try {
      const { username, password } = (req as any).body || {};
      if (username !== env.adminUser || password !== env.adminPass) {
        return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid username or password' } });
      }
      const token = await signToken({ sub: env.adminUser, role: 'admin' });
      return res.json({ token, tokenType: 'Bearer', expiresIn: env.tokenTtlSeconds });
    } catch (e: any) {
      return res.status(500).json({ error: { code: 'LOGIN_FAILED', message: e?.message || 'Login failed' } });
    }
  });

  // Logout: stateless JWT → client tự bỏ token
  app.post('/auth/logout', (_req: Request, res: Response) => {
    return res.json({ ok: true });
  });
}
