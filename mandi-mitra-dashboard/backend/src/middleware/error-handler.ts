import type { NextFunction, Request, Response } from 'express';
import createHttpError from 'http-errors';
import { logger } from '../utils/logger.js';

interface HttpError extends Error {
  status?: number;
  statusCode?: number;
  expose?: boolean;
  details?: unknown;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: HttpError, req: Request, res: Response, _next: NextFunction): void {
  const statusCode = err.status ?? err.statusCode ?? 500;
  const payload = {
    status: 'error' as const,
    message: statusCode >= 500 && !err.expose ? 'Internal server error' : err.message,
    details: err.details,
  };

  if (statusCode >= 500) {
    logger.error(`Unhandled error on ${req.method} ${req.originalUrl}`, err);
  } else {
    logger.warn(`Client error on ${req.method} ${req.originalUrl}`, err);
  }

  res.status(statusCode).json(payload);
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(createHttpError(404, `Route ${req.method} ${req.originalUrl} not found`));
}
