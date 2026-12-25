/**
 * Serveur de développement autonome utilisant MongoDB en mémoire (mongodb-memory-server).
 * À utiliser UNIQUEMENT en développement/démonstration locale lorsque MongoDB Atlas
 * ou un service mongod local n'est pas encore configuré.
 * En production, utilisez toujours `npm start` avec MONGODB_URI.
 */
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { seedDatabase } from './services/seedService.js';
import { logger } from './utils/logger.js';

async function bootstrap() {
  if (env.NODE_ENV === 'production') {
    throw new Error('server-memory ne doit jamais être utilisé en production.');
  }

  const mongod = await MongoMemoryServer.create({
    instance: { dbName: 'fayomi_portfolio_dev' },
  });
  const uri = mongod.getUri();
  await connectDatabase(uri);
  await seedDatabase({ force: false });

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`Portfolio API (DEV MongoMemoryServer) listening on http://localhost:${env.PORT}`, {
      health: `http://localhost:${env.PORT}/api/health`,
      note: 'Les données sont stockées dans une instance MongoDB en mémoire pour cette session.',
    });
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      await mongod.stop();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  logger.error('Fatal dev memory server error', {
    message: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});
