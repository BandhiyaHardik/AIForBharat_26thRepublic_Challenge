import { FarmerSequence } from '../models/FarmerSequence.js';

export async function generateNextFarmerId(): Promise<string> {
  const sequence = await FarmerSequence.findOneAndUpdate(
    { key: 'farmer' },
    { $inc: { current: 1 }, $setOnInsert: { key: 'farmer' } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).lean();

  const value = sequence?.current ?? 1;
  return `f${value.toString().padStart(3, '0')}`;
}
