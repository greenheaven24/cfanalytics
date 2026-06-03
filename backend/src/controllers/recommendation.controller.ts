import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as recService from '../services/recommendation.service';

const generateSchema = z.object({
  targetRating: z.number().int().min(800).max(4000),
});

export async function generateRecommendations(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = generateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'targetRating must be an integer between 800 and 4000' });
      return;
    }
    const recs = await recService.saveAndGetRecommendations(
      req.params.handle as string,
      parsed.data.targetRating
    );
    res.json(recs);
  } catch (err) {
    next(err);
  }
}

export async function getRecommendations(req: Request, res: Response, next: NextFunction) {
  try {
    const showSolved = req.query.solved === 'true';
    const recs = await recService.getStoredRecommendations(req.params.handle as string, showSolved);
    res.json(recs);
  } catch (err) {
    next(err);
  }
}
