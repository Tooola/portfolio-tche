import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

async function bootstrap() {
  try {
    await connectDatabase(env.MONGODB_URI);

    const app = createApp();
    const server = app.listen(env.PORT, () => {
      logger.info(`Portfolio API listening on http://localhost:${env.PORT}`, {
        env: env.NODE_ENV,
        health: `http://localhost:${env.PORT}/api/health`,
      });
    });

    const shutdown = async (signal: string) => {
      logger.info(`${signal} received — shutting down gracefully`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    logger.error('Fatal server startup error', {
      message: err instanceof Error ? err.message : String(err),
    });
    process.exit(1);
  }
}

bootstrap();
