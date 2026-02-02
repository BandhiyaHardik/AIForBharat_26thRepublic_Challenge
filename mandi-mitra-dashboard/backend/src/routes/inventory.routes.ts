import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import {
  listInventory,
  createInventory,
  updateInventory,
  adjustInventory,
  archiveInventory,
  restoreInventory,
} from '../controllers/inventory.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', listInventory);
router.post('/', createInventory);
router.patch('/:inventoryId', updateInventory);
router.post('/:inventoryId/adjust', adjustInventory);
router.delete('/:inventoryId', archiveInventory);
router.post('/:inventoryId/restore', restoreInventory);

export default router;
