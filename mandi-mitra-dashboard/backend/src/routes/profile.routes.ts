import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { getProfile, saveProfile } from '../controllers/profile.controller.js';

const router = Router();

router.use(authenticate);
router.get('/', getProfile);
router.post('/', saveProfile);

export default router;
