import pino, { Logger as PinoLogger } from 'pino';
import { env } from '../config/env.js';

export type Logger = PinoLogger;

export const logger: Logger = pino({
  name: env.SERVICE_NAME,
  level: env.LOG_LEVEL,
  transport: process.env.NODE_ENV === 'production' ? undefined : {
    target: 'pino-pretty',
    options: { colorize: true, translateTime: 'SYS:standard' }
  },
  base: undefined
});
