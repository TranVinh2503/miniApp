import type { Handler } from '../types.js';
import type { PingInput, PingOutput } from '../schemas/ping.js';

export const pingHandler: Handler<PingInput, PingOutput> = async (input, _ctx) => {
  return {
    reply: input.message === undefined ? 'pong' : `pong: ${input.message}`,
    timestamp: new Date().toISOString()
  };
};
