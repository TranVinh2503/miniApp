import type { Express, Request, Response, NextFunction } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { env } from '../config/env.js';
import { randomUUID } from 'node:crypto';

function addForwardHeaders(proxyReq: any, req: Request, _res: Response) {
  // Correlation ID passthrough
  const cid = (req.headers['x-correlation-id'] as string) || randomUUID();
  proxyReq.setHeader('x-correlation-id', cid);
}

function forwardBodyIfPresent(proxyReq: any, req: Request) {
  if (!req.body || Object.keys(req.body).length === 0) return;
  const contentType = (req.headers['content-type'] || '').toString();
  if (contentType.includes('application/json')) {
    const bodyData = JSON.stringify(req.body);
    proxyReq.setHeader('Content-Type', 'application/json');
    proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
    proxyReq.write(bodyData);
  }
}

export function mountAiPhotoEditor(app: Express, authMw: (req: Request, res: Response, next: NextFunction) => void) {
  const target = env.aiPhotoEditorUrl;

  // Common proxy factory
  const mkProxy = createProxyMiddleware({
    target,
    changeOrigin: true,
    // Preserve the full original path; Express strips the mount path from req.url
    pathRewrite: (path: string, req: Request): string => (req as any).originalUrl,
    on: {
      proxyReq: (proxyReq, req: Request, res: Response) => {
        addForwardHeaders(proxyReq, req, res);
        forwardBodyIfPresent(proxyReq, req);
      }
    }
  });

  // NO_AUTH endpoints (Gateway will allow public access)
  const noAuthPaths = [
    '/api/v1/aiPhoto/categories', // GET list
    '/api/v1/aiPhoto/products/by-category', // GET list by category
    '/api/v1/aiPhoto/generate' // POST generate
  ];

  // Public routes (no auth)
  app.use((req: Request, res: Response, next: NextFunction) => {
    const p = req.path;
    if (p === '/api/v1/aiPhoto/categories' && req.method === 'GET') return mkProxy(req, res, next);
    if (p.startsWith('/api/v1/aiPhoto/products/by-category') && req.method === 'GET') return mkProxy(req, res, next);
    if (p === '/api/v1/aiPhoto/generate' && req.method === 'POST') return mkProxy(req, res, next);
    if (p.startsWith('/api/v1/aiPhoto/generate/jobs/') && req.method === 'GET') return mkProxy(req, res, next);
    return next();
  });

  // Auth-required routes (all remaining under /api/v1/aiPhoto)
  app.use('/api/v1/aiPhoto', (req: Request, res: Response, next: NextFunction) => {
    // Skip those already captured by public block
    const isPublic =
      (req.path === '/api/v1/aiPhoto/categories' && req.method === 'GET') ||
      (req.path.startsWith('/api/v1/aiPhoto/products/by-category') && req.method === 'GET') ||
      (req.path === '/api/v1/aiPhoto/generate' && req.method === 'POST') ||
      (req.path.startsWith('/api/v1/aiPhoto/generate/jobs/') && req.method === 'GET');
    if (isPublic) return next();

    // Require auth via provided middleware then proxy
    return authMw(req, res, (err?: unknown) => {
      if (err) return next(err);
      return mkProxy(req, res, next);
    });
  });
}
