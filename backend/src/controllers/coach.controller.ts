import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import * as analysisService from '../services/analysis.service';
import * as weaknessService from '../services/weakness.service';
import * as aiService from '../services/ai/ai.service';

const generateSchema = z.object({
  targetRating: z.number().int().min(800).max(4000),
});

export async function generateReport(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = generateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'targetRating must be an integer between 800 and 4000' });
      return;
    }
    const { targetRating } = parsed.data;
    const handle = req.params.handle as string;

    const [profile, ratingDist, topics, weaknesses, contestSummary] = await Promise.all([
      analysisService.getOrRefreshProfile(handle),
      analysisService.getRatingDistribution(handle),
      analysisService.getTopicAnalysis(handle),
      weaknessService.detectWeaknesses(handle),
      analysisService.getContestSummary(handle),
    ]);

    const currentRating = profile.rating ?? 1200;
    const ratingDistMap: Record<number, number> = {};
    for (const b of ratingDist) ratingDistMap[b.rating] = b.solved;

    const recentContestDelta =
      contestSummary.trend.length >= 3
        ? contestSummary.trend.slice(-3).reduce((acc, c) => acc + c.ratingChange, 0)
        : 0;

    const report = await aiService.generateCoachingReport({
      currentRating,
      targetRating,
      contestsPlayed: profile.contestCount,
      totalSolved: profile.totalSolved,
      acceptanceRate: profile.acceptanceRate,
      ratingDistribution: ratingDistMap,
      topTags: topics.slice(0, 10),
      weaknesses,
      recentContestDelta,
    });

    const user = await prisma.user.findUnique({ where: { handle } });
    if (user) {
      await prisma.aIReport.create({
        data: {
          userId: user.id,
          handle,
          targetRating,
          currentRating,
          provider: report.provider,
          summary: report.summary,
          weaknesses: report.weaknesses as unknown as object,
          roadmap: report.roadmap as unknown as object,
          dailyPlan: report.dailyPlan as unknown as object,
          milestones: report.milestones as unknown as object,
        },
      });
    }

    res.json(report);
  } catch (err) {
    next(err);
  }
}

export async function getLatestReport(req: Request, res: Response, next: NextFunction) {
  try {
    const handle = req.params.handle as string;
    const user = await prisma.user.findUnique({ where: { handle } });
    if (!user) {
      res.status(404).json({ error: 'No report found' });
      return;
    }
    const report = await prisma.aIReport.findFirst({
      where: { userId: user.id },
      orderBy: { generatedAt: 'desc' },
    });
    if (!report) {
      res.status(404).json({ error: 'No report found' });
      return;
    }
    res.json(report);
  } catch (err) {
    next(err);
  }
}
