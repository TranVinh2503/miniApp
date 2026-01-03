import { Pool } from 'pg';
import { env } from '../config/env.js';
import { logger } from '../observability/logger.js';

export const pgPool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  ssl: env.DB_SSL ? { rejectUnauthorized: false } : undefined,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000
});

pgPool.on('error', (err: unknown) => {
  logger.error({ err }, 'pg pool error');
});

export async function healthCheckDb(): Promise<boolean> {
  try {
    const res = await pgPool.query('SELECT 1');
    return res.rowCount === 1;
  } catch (err: unknown) {
    logger.error({ err }, 'db healthcheck failed');
    return false;
  }
}
