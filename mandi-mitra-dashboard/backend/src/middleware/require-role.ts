import createHttpError from 'http-errors';
import type { RequestHandler } from 'express';
import type { UserRole } from '../models/User.js';

export const requireRole = (role: UserRole): RequestHandler => {
  return (req, _res, next) => {
    if (!req.authUser) {
      next(createHttpError(401, 'Authentication required'));
      return;
    }

    if (req.authUser.role !== role) {
      next(createHttpError(403, 'Insufficient privileges'));
      return;
    }

    next();
  };
};

export const requireAnyRole = (roles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.authUser) {
      next(createHttpError(401, 'Authentication required'));
      return;
    }

    if (!roles.includes(req.authUser.role as UserRole)) {
      next(createHttpError(403, 'Insufficient privileges'));
      return;
    }

    next();
  };
};
