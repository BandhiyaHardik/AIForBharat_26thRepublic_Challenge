import { Router } from 'express';
import {
  captureOfflineJob,
  login,
  metrics,
  logout,
  otpRequest,
  otpVerify,
  register,
  session,
} from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/metrics', metrics);
router.post('/offline', captureOfflineJob);
router.post('/otp', otpRequest);
router.post('/otp/verify', otpVerify);
router.get('/session', session);

export default router;
