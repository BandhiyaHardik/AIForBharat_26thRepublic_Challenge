import type { Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { asyncHandler } from '../middleware/async-handler.js';
import { env } from '../config/env.js';
import {
  getAuthMetrics,
  loginUser,
  recordOfflineJob,
  registerUser,
  requestOtp,
  verifyOtp,
} from '../services/auth.service.js';
import { User } from '../models/User.js';
import { generateNextFarmerId } from '../utils/farmer-id.js';

const cookieName = 'mandi_session';

function buildCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' as const : 'lax' as const,
    maxAge: 1000 * 60 * 60 * 6, // 6 hours
    domain: env.COOKIE_DOMAIN ?? undefined,
    path: '/',
  };
}

function extractBearerToken(req: Request): string | null {
  const cookieToken = req.cookies?.[cookieName];
  if (cookieToken) {
    return cookieToken;
  }

  const header = req.header('authorization');
  if (!header) {
    return null;
  }

  const [scheme, value] = header.split(' ');
  if (scheme?.toLowerCase() === 'bearer' && value) {
    return value.trim();
  }

  return null;
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const user = await registerUser(req.body);
  res.status(201).json({
    status: 'success',
    user,
    message: 'Account created successfully',
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await loginUser(req.body);

  res
    .cookie(cookieName, result.token, buildCookieOptions())
    .json({
      status: 'success',
      user: result.user,
      profile: result.profile,
      deviceLabel: result.deviceLabel,
      expiresIn: env.JWT_EXPIRY,
    });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res
    .clearCookie(cookieName, buildCookieOptions())
    .json({ status: 'success', message: 'Signed out' });
});

export const metrics = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await getAuthMetrics();
  res.json(stats);
});

export const captureOfflineJob = asyncHandler(async (req: Request, res: Response) => {
  const job = await recordOfflineJob(req.body);
  res.status(202).json({ status: 'queued', id: job._id });
});

export const otpRequest = asyncHandler(async (req: Request, res: Response) => {
  const details = await requestOtp(req.body);
  res.json({
    status: 'success',
    phone: details.phone,
    expiresAt: details.expiresAt,
    message: env.NODE_ENV === 'production' ? 'OTP sent' : `OTP generated: ${details.code}`,
  });
});

export const otpVerify = asyncHandler(async (req: Request, res: Response) => {
  const result = await verifyOtp(req.body);

  res
    .cookie(cookieName, result.token, buildCookieOptions())
    .json({
      status: 'success',
      user: result.user,
      profile: result.profile,
      expiresIn: env.JWT_EXPIRY,
    });
});

export const session = asyncHandler(async (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  if (!token) {
    res.json({ authenticated: false });
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload & { sub?: string };
    if (!payload?.sub) {
      res.json({ authenticated: false });
      return;
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      res.json({ authenticated: false });
      return;
    }

    if (!user.farmerId) {
      user.farmerId = await generateNextFarmerId();
      await user.save();
    }

    const nameEntries = user.name instanceof Map
      ? Array.from(user.name.entries())
      : Object.entries(user.name ?? {});

    res.json({
      authenticated: true,
      user: {
        id: user._id.toString(),
        farmerId: user.farmerId,
        account: user.farmerId ?? user.email,
        email: user.email,
        phone: user.phone,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        textDirection: user.textDirection,
        name: Object.fromEntries(nameEntries),
      },
    });
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.json({ authenticated: false, reason: 'expired' });
      return;
    }

    res.json({ authenticated: false });
  }
});
