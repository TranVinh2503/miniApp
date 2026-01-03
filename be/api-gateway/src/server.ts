import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { authMiddleware } from './middleware/auth.js';
import { mountAiPhotoEditor } from './routes/aiPhotoEditor.js';
import { mountAuth } from './routes/auth.js';
import { mountAssets } from './routes/assets.js';
import { mountConversation } from './routes/conversation.js';

const app = express();

app.use(helmet());
const corsOrigin = (env.corsOrigins.length === 1 && env.corsOrigins[0] === '*') ? true : env.corsOrigins;
app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 60_000, max: 120, standardHeaders: true, legacyHeaders: false }));

// Health
app.get('/health/live', (_req, res) => res.json({ status: 'ok' }));
app.get('/health/ready', (_req, res) => res.json({ status: 'ok' }));

// Auth routes
mountAuth(app);

// Mount upstream services
// IMPORTANT: Order matters! More specific routes MUST come before wildcard routes
mountConversation(app);  // Must be BEFORE mountAssets (has /api/v1/logo/chat)
mountAiPhotoEditor(app, authMiddleware);
mountAssets(app);  // Has wildcard /api/v1/logo/* so must be LAST

// Error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = typeof err?.status === 'number' ? err.status : 500;
  const code = err?.code || 'INTERNAL_ERROR';
  const message = err?.message || 'Gateway error';
  res.status(status).json({ error: { code, message } });
});

app.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`API Gateway listening on http://localhost:${env.port}`);
});
