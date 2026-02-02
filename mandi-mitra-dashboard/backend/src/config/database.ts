import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

mongoose.set('strictQuery', true);

export async function connectToDatabase(): Promise<void> {
  const connection = await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 30_000,
  });

  const dbName = connection.connection.db?.databaseName ?? '(unknown)';
  logger.info(`📦 Connected to MongoDB ${dbName}`);
}

export async function disconnectFromDatabase(): Promise<void> {
  await mongoose.disconnect();
  logger.info('🔌 MongoDB connection closed');
}
