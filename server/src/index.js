const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const app = require('./app');
const { connectDB } = require('./config/db');
const { ensureSeed } = require('./services/seed');

const port = Number(process.env.PORT) || 5001;
const shouldAutoSeed =
  process.env.AUTO_SEED === 'true' ||
  (process.env.NODE_ENV !== 'production' && process.env.AUTO_SEED !== 'false');

async function start() {
  await connectDB();
  if (shouldAutoSeed) await ensureSeed();

  app.listen(port, () => {
    console.log(`[api] Namma Kere listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('[api] Could not start:', error);
  process.exit(1);
});
