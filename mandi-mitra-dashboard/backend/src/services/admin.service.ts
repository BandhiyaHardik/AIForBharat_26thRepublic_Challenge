import { logger } from '../utils/logger.js';
import { User } from '../models/User.js';

export const DEFAULT_ADMIN_EMAIL = 'admin@gmail.com';
export const DEFAULT_ADMIN_PASSWORD = 'admin123';

export async function ensureDefaultAdminAccount(): Promise<void> {
  const existing = await User.findOne({ email: DEFAULT_ADMIN_EMAIL }).select('+passwordHash');

  if (!existing) {
    const passwordHash = await User.hashPassword(DEFAULT_ADMIN_PASSWORD);
    await User.create({
      email: DEFAULT_ADMIN_EMAIL,
      passwordHash,
      name: { en: 'Super Administrator' },
      role: 'admin',
      preferredLanguage: 'en',
      textDirection: 'ltr',
      status: 'active',
    });
    logger.info('Default admin account created for admin@gmail.com');
    return;
  }

  const updates: Record<string, unknown> = {};

  if (existing.role !== 'admin') {
    updates.role = 'admin';
  }

  if (existing.status !== 'active') {
    updates.status = 'active';
  }

  if (!(existing.name instanceof Map) || !existing.name.get('en')) {
    updates.name = { en: existing.name instanceof Map ? existing.name.get('en') ?? 'Super Administrator' : 'Super Administrator' };
  }

  updates.passwordHash = await User.hashPassword(DEFAULT_ADMIN_PASSWORD);

  if (Object.keys(updates).length > 0) {
    await User.updateOne({ _id: existing._id }, { $set: updates });
    logger.info('Default admin account refreshed for admin@gmail.com');
  }
}
