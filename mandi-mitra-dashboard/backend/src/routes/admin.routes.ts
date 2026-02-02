import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { requireRole } from '../middleware/require-role.js';
import { listUsers, updateUserRole, createUser } from '../controllers/admin.controller.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.post('/users', createUser);
router.get('/users', listUsers);
router.patch('/users/:id/role', updateUserRole);

export default router;
