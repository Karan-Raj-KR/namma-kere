const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });

const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase, DEMO_ACCOUNTS } = require('../services/seed');

async function run() {
  if (!process.env.MONGODB_URI) {
    console.warn(
      '[seed] No MONGODB_URI set. A temporary in-memory database will be seeded, then thrown away.'
    );
  }

  await connectDB();
  const result = await seedDatabase({ force: true });
  console.log('[seed] done:', result);
  console.log('[seed] demo logins:', DEMO_ACCOUNTS);
  await disconnectDB();
  process.exit(0);
}

run().catch((error) => {
  console.error('[seed] failed:', error);
  process.exit(1);
});
