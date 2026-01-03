import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import pinoHttp from 'pino-http';
import type { Request } from 'express';
import { logger } from '../../infra/observability/logger.js';
import { correlationId } from './middleware/correlationId.js';
import { errorHandler } from './middleware/errorHandler.js';
import { categoryRouter } from './routes/category.js';
import { productRouter } from './routes/product.js';
import { healthRouter } from './routes/health.js';
import { generateRouter } from './routes/generate.js';
import { analysisRouter } from './routes/analysis.js';
import swaggerUi from 'swagger-ui-express';
import { readFileSync } from 'fs';
import path from 'path';
import YAML from 'yaml';
import morgan from 'morgan';

export function createServer() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(correlationId);
  if (process.env.NODE_ENV !== 'production') {
    app.use(morgan('dev'));
  }
  const pretty = process.env.LOG_PRETTY === 'true' || process.env.NODE_ENV !== 'production';
  app.use((pinoHttp as any)({
    customProps: (req: Request) => ({ correlationId: (req as any).correlationId }),
    // Hide noisy headers and sensitive data
    redact: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["x-forwarded-for"]',
      'req.headers["user-agent"]',
      'res.headers'
    ],
    // Compact, readable structures
    serializers: {
      req(req: any) {
        return { method: req.method, url: req.url };
      },
      res(res: any) {
        return { statusCode: res.statusCode };
      }
    },
    // Skip health noise
    autoLogging: { ignore: (req: any) => typeof req.url === 'string' && req.url.includes('/health') },
    // Friendlier levels
    customLogLevel: (_req: any, res: any, err?: any) => {
      if (err || (res && res.statusCode >= 500)) return 'error';
      if (res && res.statusCode >= 400) return 'warn';
      return 'info';
    },
    customReceivedMessage: (req: any) => `=> ${req.method} ${req.url}`,
    customSuccessMessage: (req: any, res: any) => `<= ${res.statusCode} ${req.method} ${req.url}`,
    customErrorMessage: (req: any, res: any, err: any) => `<= ${res?.statusCode ?? ''} ${req.method} ${req.url} ${err?.message ?? ''}`,
    ...(pretty
      ? { transport: { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:standard', ignore: 'pid,hostname' } } }
      : {})
  }));

  const basePath = '/api/v1/aiPhoto';
  app.use(`${basePath}/categories`, categoryRouter);
  app.use(`${basePath}/products`, productRouter);
  app.use(`${basePath}/health`, healthRouter);
  app.use(`${basePath}/generate`, generateRouter);
  app.use(`${basePath}/analysis`, analysisRouter);

  // Swagger UI at /api-docs
  try {
    const specPath = path.resolve(process.cwd(), 'api', 'openapi.yaml');
    const file = readFileSync(specPath, 'utf8');
    const openapiSpec = YAML.parse(file);
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));
  } catch (e) {
    logger.warn({ err: e }, 'failed to load OpenAPI spec');
  }

  app.use(errorHandler);

  return app;
}
