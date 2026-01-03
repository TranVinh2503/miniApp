import type { Express, Request, Response, NextFunction } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { env } from '../config/env.js';
import { randomUUID } from 'node:crypto';
// @ts-ignore - Buffer is a global Node.js object
declare const Buffer: any;

function addForwardHeaders(proxyReq: any, req: Request, _res: Response) {
  const cid = (req.headers['x-correlation-id'] as string) || randomUUID();
  proxyReq.setHeader('x-correlation-id', cid);
}

export function mountAssets(app: Express) {
  const target = env.assetsJobUrl;
  const mkProxy = createProxyMiddleware({
    target,
    changeOrigin: true,
    on: { 
      proxyReq: (proxyReq: any, req: Request, _res: Response) => {
        addForwardHeaders(proxyReq, req, _res);
        
        // CRITICAL FIX: Rewrite body because express.json() consumed the stream
        if (req.body && Object.keys(req.body).length > 0) {
          const bodyData = JSON.stringify(req.body);
          const bodyBuffer = Buffer.from(bodyData, 'utf8');
          
          proxyReq.setHeader('Content-Type', 'application/json; charset=utf-8');
          proxyReq.setHeader('Content-Length', String(bodyBuffer.length));
          proxyReq.write(bodyBuffer);
          proxyReq.end();
        }
      }
    },
    pathRewrite: (_path: string, req: Request) => req.originalUrl // preserve full original path
  });

  // IMPORTANT: These routes should NOT conflict with conversation routes
  // Conversation service handles:
  //   - /api/v1/logo/chat
  //   - /api/v1/logo/getBranding
  // Assets service handles OTHER /api/v1/logo/* routes (backgrounds, emblems, layouts, etc.)
  
  // Specific routes for assets (NOT chat or getBranding)
  // Using wildcard /* to match all sub-paths
  app.use('/api/v1/logo/background', (req: Request, res: Response, next: NextFunction) => mkProxy(req, res, next));
  app.use('/api/v1/logo/emblem', (req: Request, res: Response, next: NextFunction) => mkProxy(req, res, next));
  app.use('/api/v1/logo/layout', (req: Request, res: Response, next: NextFunction) => mkProxy(req, res, next));
  app.use('/api/v1/logo/job', (req: Request, res: Response, next: NextFunction) => mkProxy(req, res, next));
}
