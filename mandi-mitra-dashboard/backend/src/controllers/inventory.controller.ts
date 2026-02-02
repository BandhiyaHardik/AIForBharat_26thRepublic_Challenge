import type { Request, Response } from 'express';
import { asyncHandler } from '../middleware/async-handler.js';
import {
  parseInventoryListOptions,
  listInventoryItems,
  createInventoryItem,
  updateInventoryItem,
  adjustInventoryQuantity,
  archiveInventoryItem,
  restoreInventoryItem,
} from '../services/inventory.service.js';

export const listInventory = asyncHandler(async (req: Request, res: Response) => {
  if (!req.authUser) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  const options = parseInventoryListOptions(req.query ?? {});
  const result = await listInventoryItems(req.authUser.id, options);
  res.json(result);
});

export const createInventory = asyncHandler(async (req: Request, res: Response) => {
  if (!req.authUser) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  const item = await createInventoryItem(req.authUser.id, req.body ?? {});
  res.status(201).json({ status: 'created', item });
});

export const updateInventory = asyncHandler(async (req: Request, res: Response) => {
  if (!req.authUser) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  const item = await updateInventoryItem(req.authUser.id, req.params.inventoryId, req.body ?? {});
  res.json({ status: 'updated', item });
});

export const adjustInventory = asyncHandler(async (req: Request, res: Response) => {
  if (!req.authUser) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  const item = await adjustInventoryQuantity(req.authUser.id, req.params.inventoryId, req.body ?? {});
  res.json({ status: 'adjusted', item });
});

export const archiveInventory = asyncHandler(async (req: Request, res: Response) => {
  if (!req.authUser) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  const item = await archiveInventoryItem(req.authUser.id, req.params.inventoryId);
  res.json({ status: 'archived', item });
});

export const restoreInventory = asyncHandler(async (req: Request, res: Response) => {
  if (!req.authUser) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  const item = await restoreInventoryItem(req.authUser.id, req.params.inventoryId, req.body ?? {});
  res.json({ status: 'restored', item });
});
