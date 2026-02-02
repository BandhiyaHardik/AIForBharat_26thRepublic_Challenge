import createHttpError from 'http-errors';
import { Types } from 'mongoose';
import { z } from 'zod';
import { InventoryItem } from '../models/InventoryItem.js';
import { generateNextInventoryFid } from '../utils/inventory-fid.js';
import {
  calculateInventoryMetrics,
  syncProfileInventorySnapshot,
  type InventoryLike,
  loadInventoryMetricsForUser,
} from './inventory-metrics.service.js';

const UNIT_VALUES = ['kg', 'quintal', 'tonne'] as const;
const STATUS_VALUES = ['stored', 'reserved', 'in-transit', 'sold', 'archived'] as const;
const CONDITION_VALUES = ['fresh', 'cooled', 'dry', 'processing'] as const;

export const INVENTORY_STATUS_VALUES = STATUS_VALUES;

const createInventorySchema = z.object({
  crop: z.string().min(2).max(120),
  variety: z.string().min(1).max(120).optional(),
  grade: z.string().min(1).max(60).optional(),
  quantityKg: z.coerce.number().min(0),
  unit: z.enum(UNIT_VALUES).default('kg'),
  status: z.enum(STATUS_VALUES).default('stored'),
  condition: z.enum(CONDITION_VALUES).default('fresh'),
  storageLocation: z.string().min(1).max(160).optional(),
  minPricePerKg: z.coerce.number().min(0).optional(),
  targetPricePerKg: z.coerce.number().min(0).optional(),
  harvestDate: z.coerce.date().optional(),
  expiresAt: z.coerce.date().optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string().min(1).max(40)).max(12).optional(),
});

const updateInventorySchema = createInventorySchema.partial();

const adjustQuantitySchema = z.object({
  deltaKg: z.coerce.number().refine((value) => value !== 0, { message: 'Adjustment must change quantity' }),
  reason: z.string().max(200).optional(),
});

const restoreInventorySchema = z.object({
  status: z.enum(STATUS_VALUES).optional(),
});

const listInventoryQuerySchema = z.object({
  status: z.enum(STATUS_VALUES).optional(),
  search: z.string().optional(),
  limit: z.coerce.number().min(1).max(500).optional(),
});

export type InventoryCreateInput = z.infer<typeof createInventorySchema>;
export type InventoryUpdateInput = z.infer<typeof updateInventorySchema>;
export type InventoryListOptions = z.infer<typeof listInventoryQuerySchema>;
export type InventoryAdjustInput = z.infer<typeof adjustQuantitySchema>;
export type InventoryRestoreInput = z.infer<typeof restoreInventorySchema>;

export function parseInventoryListOptions(query: unknown): InventoryListOptions {
  return listInventoryQuerySchema.parse(query ?? {});
}

async function backfillMissingFids(userId: string) {
  const userObjectId = new Types.ObjectId(userId);
  const missing = await InventoryItem.find({
    user: userObjectId,
    $or: [{ fid: { $exists: false } }, { fid: '' }],
  })
    .sort({ createdAt: 1 })
    .select('_id')
    .lean();

  for (const record of missing) {
    const fid = await generateNextInventoryFid(userObjectId);
    await InventoryItem.updateOne(
      { _id: record._id, $or: [{ fid: { $exists: false } }, { fid: '' }] },
      { fid },
    );
  }
}

const buildQuery = (userId: string, options: InventoryListOptions) => {
  const query: Record<string, unknown> = {
    user: new Types.ObjectId(userId),
    archived: false,
  };

  if (options.status) {
    if (options.status === 'archived') {
      query.archived = true;
    } else {
      query.status = options.status;
    }
  }

  if (options.search) {
    query.$or = [
      { crop: { $regex: options.search, $options: 'i' } },
      { variety: { $regex: options.search, $options: 'i' } },
      { tags: { $regex: options.search, $options: 'i' } },
    ];
  }

  return query;
};

export async function listInventoryItems(userId: string, options: InventoryListOptions) {
  await backfillMissingFids(userId);

  const query = buildQuery(userId, options);

  const findQuery = InventoryItem.find(query).sort({ updatedAt: -1 });
  if (options.limit) {
    findQuery.limit(options.limit);
  }

  const items = await findQuery.lean<InventoryLike[]>();
  const filteredMetrics = calculateInventoryMetrics(items);
  const hasFilters = Boolean(options.status) || Boolean(options.search) || typeof options.limit === 'number';
  const globalMetrics = hasFilters ? await loadInventoryMetricsForUser(userId) : filteredMetrics;

  return {
    items,
    stats: filteredMetrics.stats,
    readiness: globalMetrics.readiness,
    holdings: globalMetrics.holdings,
  };
}

export async function createInventoryItem(userId: string, payload: unknown) {
  const input = createInventorySchema.parse(payload);

  const userObjectId = new Types.ObjectId(userId);
  const fid = await generateNextInventoryFid(userObjectId);
  const item = await InventoryItem.create({
    user: userObjectId,
    fid,
    ...input,
  });

  await syncProfileInventorySnapshot(userId);

  return item.toObject();
}

export async function updateInventoryItem(userId: string, itemId: string, payload: unknown) {
  const input = updateInventorySchema.parse(payload);

  const item = await InventoryItem.findOneAndUpdate(
    { _id: itemId, user: userId },
    { ...input },
    { new: true, runValidators: true },
  ).lean();

  if (!item) {
    throw createHttpError(404, 'Inventory lot not found');
  }

  await syncProfileInventorySnapshot(userId);

  return item;
}

export async function adjustInventoryQuantity(userId: string, itemId: string, payload: unknown) {
  const input = adjustQuantitySchema.parse(payload);

  const item = await InventoryItem.findOne({ _id: itemId, user: userId });
  if (!item) {
    throw createHttpError(404, 'Inventory lot not found');
  }

  const nextQuantity = item.quantityKg + input.deltaKg;
  if (nextQuantity < 0) {
    throw createHttpError(400, 'Adjustment would result in negative stock');
  }

  item.quantityKg = nextQuantity;
  if (nextQuantity === 0 && item.status !== 'sold') {
    item.status = 'sold';
  }
  await item.save();

  await syncProfileInventorySnapshot(userId);

  const plain = item.toObject();
  return plain;
}

export async function archiveInventoryItem(userId: string, itemId: string) {
  const item = await InventoryItem.findOneAndUpdate(
    { _id: itemId, user: userId },
    { archived: true, status: 'archived' },
    { new: true },
  ).lean();

  if (!item) {
    throw createHttpError(404, 'Inventory lot not found');
  }

  await syncProfileInventorySnapshot(userId);

  return item;
}

export async function restoreInventoryItem(userId: string, itemId: string, payload: unknown) {
  const input = restoreInventorySchema.parse(payload ?? {});

  const update: Partial<{ archived: boolean; status: string }> = { archived: false };
  if (input.status) {
    update.status = input.status === 'archived' ? 'stored' : input.status;
  } else {
    update.status = 'stored';
  }

  const item = await InventoryItem.findOneAndUpdate(
    { _id: itemId, user: userId },
    update,
    { new: true, runValidators: true },
  ).lean();

  if (!item) {
    throw createHttpError(404, 'Inventory lot not found');
  }

  await syncProfileInventorySnapshot(userId);

  return item;
}
