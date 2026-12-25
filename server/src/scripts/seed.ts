import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { seedDatabase } from '../services/seedService.js';
import { logger } from '../utils/logger.js';

async function run() {
  const force = process.argv.includes('--force');
  await connectDatabase(env.MONGODB_URI);
  await seedDatabase({ force });
  logger.info('Seed completed successfully', { force });
  await disconnectDatabase();
}

run().catch((err) => {
  logger.error('Seed failed', { message: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
