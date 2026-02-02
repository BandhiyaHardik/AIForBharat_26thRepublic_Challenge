import { Types } from 'mongoose';
import { InventorySequence } from '../models/InventorySequence.js';

function asObjectId(userId: string | Types.ObjectId): Types.ObjectId {
  return userId instanceof Types.ObjectId ? userId : new Types.ObjectId(userId);
}

export async function generateNextInventoryFid(userId: string | Types.ObjectId): Promise<string> {
  const userObjectId = asObjectId(userId);
  const sequence = await InventorySequence.findOneAndUpdate(
    { user: userObjectId },
    { $inc: { current: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).lean();

  const value = sequence?.current ?? 1;
  return `F${value.toString().padStart(3, '0')}`;
}

export async function resetInventoryFidSequence(userId: string | Types.ObjectId): Promise<void> {
  const userObjectId = asObjectId(userId);
  await InventorySequence.findOneAndUpdate(
    { user: userObjectId },
    { current: 0 },
    { upsert: true, setDefaultsOnInsert: true },
  );
}
