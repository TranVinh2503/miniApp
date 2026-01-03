import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  SERVICE_NAME: z.string().min(1).default('ai-photo-editor'),
  LOG_LEVEL: z.enum(['trace','debug','info','warn','error','fatal']).default('info'),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(5432),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1),
  DB_SSL: z.union([z.boolean(), z.string()]).transform((v)=>{
    if (typeof v === 'boolean') return v;
    return v.toLowerCase() === 'true';
  }).default(false),
  OTEL_EXPORTER_OTLP_ENDPOINT: z.string().optional().default('')
});

export type Env = z.infer<typeof EnvSchema>;

export const env: Env = EnvSchema.parse(process.env);
