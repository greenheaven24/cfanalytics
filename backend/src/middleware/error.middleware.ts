import type { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource} not found`);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}

export function errorMiddleware(
  err: Error & { statusCode?: number; status?: number; code?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Prisma not-found
  if (err.code === 'P2025') {
    res.status(404).json({ error: 'Resource not found' });
    return;
  }

  const status = err.statusCode ?? err.status ?? 500;
  const message = err.message ?? 'Internal server error';

  if (status >= 500) {
    logger.error(`${status} — ${message}`, { stack: err.stack });
  } else {
    logger.warn(`${status} — ${message}`);
  }

  // Never expose stack traces in production
  const body: Record<string, unknown> = { error: message };
  if (process.env.NODE_ENV !== 'production' && status >= 500) {
    body.stack = err.stack;
  }

  res.status(status).json(body);
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Route not found' });
}
