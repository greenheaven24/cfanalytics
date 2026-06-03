import type { Request, Response, NextFunction } from 'express';
import * as analysisService from '../services/analysis.service';

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await analysisService.getOrRefreshProfile(req.params.handle as string);
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

export async function refreshProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await analysisService.getOrRefreshProfile(req.params.handle as string, true);
    res.json(profile);
  } catch (err) {
    next(err);
  }
}
