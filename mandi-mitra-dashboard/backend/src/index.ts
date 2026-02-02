import http from 'node:http';
import app from './app.js';
import { connectToDatabase } from './config/database.js';
import { logger } from './utils/logger.js';
import { env } from './config/env.js';
import { ensureDefaultAdminAccount } from './services/admin.service.js';

const server = http.createServer(app);

async function bootstrap() {
  try {
    await connectToDatabase();
    await ensureDefaultAdminAccount();
    server.listen(env.PORT, () => {
      logger.info(`🚀 Mandi-Mitra API listening on port ${env.PORT}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server', error instanceof Error ? error : { error });
    process.exit(1);
  }
}

bootstrap();

const shutdown = (signal: NodeJS.Signals) => {
  logger.warn(`${signal} received, shutting down gracefully`);
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
