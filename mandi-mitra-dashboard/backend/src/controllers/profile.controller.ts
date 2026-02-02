import { asyncHandler } from '../middleware/async-handler.js';
import type { Request, Response } from 'express';
import { getProfileView, updateProfile } from '../services/profile.service.js';

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.authUser) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  const profile = await getProfileView(req.authUser.id);
  res.json(profile);
});

export const saveProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.authUser) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  const profile = await updateProfile(req.authUser.id, req.body ?? {});
  res.json({ status: 'success', profile });
});
