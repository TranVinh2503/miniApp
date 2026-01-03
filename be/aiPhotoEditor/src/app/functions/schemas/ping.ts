import { z } from 'zod';

export const pingInputSchema = z.object({
  message: z.string().default('ping')
});

export const pingOutputSchema = z.object({
  reply: z.string(),
  timestamp: z.string()
});

export type PingInput = z.infer<typeof pingInputSchema>;
export type PingOutput = z.infer<typeof pingOutputSchema>;
