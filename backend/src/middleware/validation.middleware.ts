import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

export const handleSchema = z.string().regex(/^[a-zA-Z0-9._-]{3,24}$/, 'Invalid Codeforces handle');
export const targetRatingSchema = z.number().int().min(800).max(4000);
export const periodSchema = z.enum(['30d', '6m', 'all']);

export function validateHandle(req: Request, res: Response, next: NextFunction): void {
  const result = handleSchema.safeParse(req.params.handle);
  if (!result.success) {
    res.status(400).json({ error: 'Invalid handle format' });
    return;
  }
  next();
}

export function validateHandlePair(req: Request, res: Response, next: NextFunction): void {
  const r1 = handleSchema.safeParse(req.params.handle1);
  const r2 = handleSchema.safeParse(req.params.handle2);
  if (!r1.success || !r2.success) {
    res.status(400).json({ error: 'Invalid handle format' });
    return;
  }
  next();
}
