import { createServer } from '../app/http/server.js';
import { env } from '../infra/config/env.js';
import { logger } from '../infra/observability/logger.js';
import { startJobWorker } from '../app/jobs/worker.js';

async function main() {
  const app = createServer();
  const port = env.PORT;
  const server = app.listen(port, () => {
    logger.info({ port }, 'http server listening');
  });
  // start async job worker
  startJobWorker();
  // Extend server timeouts to accommodate AI image generation
  try {
    // Overall inactivity timeout for a request (ms)
    // @ts-ignore - available on Node 18+
    server.requestTimeout = 180_000;
  } catch {}
  try {
    // Keep connection open long enough for large bodies/AI processing (ms)
    server.setTimeout(180_000);
  } catch {}
  try {
    // Time allowed for headers to be received (ms)
    // @ts-ignore - available on Node 18+
    server.headersTimeout = 190_000;
  } catch {}
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
