import type { Express, Request, Response, NextFunction } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { env } from '../config/env.js';
import { randomUUID } from 'node:crypto';
import { authMiddleware } from '../middleware/auth.js';
// @ts-ignore - Buffer is a global Node.js object
declare const Buffer: any;

function addForwardHeaders(proxyReq: any, req: Request, _res: Response) {
  const cid = (req.headers['x-correlation-id'] as string) || randomUUID();
  proxyReq.setHeader('x-correlation-id', cid);
}

export function mountConversation(app: Express) {
  const target = env.conversationUrl;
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
    // Preserve the full original path; Express strips the mount path from req.url
    pathRewrite: (path: string, req: Request): string => (req as any).originalUrl
  });

  // Route specific to conversation service: avoid being caught by assets catch-all
  app.use('/api/v1/logo/chat', (req: Request, res: Response, next: NextFunction) => mkProxy(req, res, next));

  // Branding public info
  app.use('/api/v1/logo/getBranding', (req: Request, res: Response, next: NextFunction) => mkProxy(req, res, next));

  // Prompt settings under /api/v1/chat/logo/*
  app.use('/api/v1/chat/logo/*', (req: Request, res: Response, next: NextFunction) => mkProxy(req, res, next));

  // Reports
  app.use('/api/v1/report/*', authMiddleware, (req: Request, res: Response, next: NextFunction) => mkProxy(req, res, next));

  // Assets (Cloudflare R2 + emblem CRUD) handled by Conversation_service
  app.use('/api/v1/assets/*', authMiddleware, (req: Request, res: Response, next: NextFunction) => mkProxy(req, res, next));
}
