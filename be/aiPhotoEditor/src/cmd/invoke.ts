import { dispatch } from '../index.js';

async function main() {
  const res = await dispatch({
    name: 'ping',
    version: 'v1',
    payload: { message: 'from-cli' },
    context: { correlationId: 'local-dev' }
  });
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(res, null, 2));
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
