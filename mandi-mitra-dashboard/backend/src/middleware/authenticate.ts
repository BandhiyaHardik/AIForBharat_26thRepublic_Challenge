import createHttpError from 'http-errors';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { User, type UserRole } from '../models/User.js';

declare module 'express-serve-static-core' {
  interface Request {
    authUser?: {
      id: string;
      email: string;
      role: UserRole;
      preferredLanguage: string;
      textDirection: 'ltr' | 'rtl';
      name: Record<string, string>;
      phone?: string;
      farmerId?: string;
    };
  }
}

const cookieName = 'mandi_session';

const extractToken = (req: Parameters<RequestHandler>[0]): string | null => {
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
};

export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      throw createHttpError(401, 'Authentication required');
    }

    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload & {
      sub?: string;
      role?: string;
      email?: string;
    };

    if (!payload?.sub) {
      throw createHttpError(401, 'Invalid session token');
    }

    const user = await User.findById(payload.sub).lean();
    if (!user) {
      throw createHttpError(401, 'Account not found');
    }

    const nameEntries = user.name instanceof Map
      ? Array.from(user.name.entries())
      : Object.entries(user.name ?? {});

    req.authUser = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      preferredLanguage: user.preferredLanguage,
      textDirection: user.textDirection,
      phone: user.phone,
      name: Object.fromEntries(nameEntries),
      farmerId: user.farmerId,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      next(createHttpError(401, 'Session expired'));
      return;
    }
    next(error);
  }
};
