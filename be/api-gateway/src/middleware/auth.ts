import type { Request, Response, NextFunction } from 'express';
import { createRemoteJWKSet, jwtVerify, jwtVerify as jwtVerifyHS } from 'jose';
import { env } from '../config/env.js';

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

async function verify(token: string) {
  if (env.jwksUri) {
    if (!jwks) jwks = createRemoteJWKSet(new URL(env.jwksUri));
    const { payload } = await jwtVerify(token, jwks, {
      issuer: env.jwtIssuer || undefined,
      audience: env.jwtAudience || undefined
    });
    return payload;
  }
  if (env.sharedSecret) {
    const secret = new TextEncoder().encode(env.sharedSecret);
    const { payload } = await jwtVerifyHS(token, secret, {});
    return payload as any;
  }
  throw new Error('AUTH_NOT_CONFIGURED');
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    if (!env.jwksUri && !env.sharedSecret) return next();
    const auth = req.headers.authorization || '';
    if (!auth.startsWith('Bearer ')) return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Missing bearer token' } });
    const token = auth.slice('Bearer '.length);
    verify(token)
      .then((payload) => {
        (req as any).user = payload;
        next();
      })
      .catch((err) => {
        return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: err?.message || 'Invalid token' } });
      });
  } catch (e: any) {
    return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: e?.message || 'Auth failed' } });
  }
}

