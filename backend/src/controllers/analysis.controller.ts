import type { Request, Response, NextFunction } from 'express';
import * as analysisService from '../services/analysis.service';
import * as weaknessService from '../services/weakness.service';
import { periodSchema } from '../middleware/validation.middleware';

export async function getRatingDistribution(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await analysisService.getRatingDistribution(req.params.handle as string);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getTopics(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await analysisService.getTopicAnalysis(req.params.handle as string);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getActivity(req: Request, res: Response, next: NextFunction) {
  try {
    const rawPeriod = req.query.period ?? '30d';
    const parsed = periodSchema.safeParse(rawPeriod);
    const period = parsed.success ? parsed.data : '30d';
    const data = await analysisService.getActivityHeatmap(req.params.handle as string, period);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getContests(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await analysisService.getContestSummary(req.params.handle as string);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getWeaknesses(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await weaknessService.detectWeaknesses(req.params.handle as string);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
