import prisma from '../lib/prisma';
import { getProblemset } from './codeforces.service';
import { logger } from '../utils/logger';

interface Recommendation {
  problemId: string;
  problemName: string;
  rating: number;
  tags: string[];
  url: string;
  reason: string;
  priority: number;
}

export async function generateRecommendations(
  handle: string,
  targetRating: number
): Promise<Recommendation[]> {
  const profile = await prisma.cFProfile.findUnique({
    where: { handle },
    include: { tagStats: true },
  });
  if (!profile) throw new Error('Profile not found');

  const currentRating = profile.rating ?? 1200;
  const minRating = Math.max(800, currentRating - 100);
  const maxRating = Math.min(3500, targetRating + 200);

  // Solved problem IDs
  const solved = await prisma.submission.findMany({
    where: { profileId: profile.id, verdict: 'OK' },
    select: { contestId: true, problemIndex: true },
  });
  const solvedSet = new Set(solved.map((s) => `${s.contestId ?? 0}_${s.problemIndex}`));

  // Weak tags (sorted by worst success rate)
  const weakTags = profile.tagStats
    .filter((t) => t.attempted >= 3)
    .sort((a, b) => a.successRate - b.successRate)
    .slice(0, 6)
    .map((t) => t.tag);

  const problems = await getProblemset();
  const candidates = problems.filter(
    (p) =>
      p.rating !== undefined &&
      p.rating >= minRating &&
      p.rating <= maxRating &&
      p.contestId !== undefined &&
      !solvedSet.has(`${p.contestId}_${p.index}`)
  );

  const scored = candidates.map((p) => {
    const weakTagMatch = p.tags.filter((t) => weakTags.includes(t)).length;
    const ratingCloseness = 1 - Math.abs((p.rating ?? currentRating) - (currentRating + 100)) / 500;
    const priority = weakTagMatch * 2 + Math.max(0, ratingCloseness);

    let reason = `Rated ${p.rating}, covers `;
    const matchedWeak = p.tags.filter((t) => weakTags.includes(t));
    if (matchedWeak.length > 0) {
      reason += `your weak areas: ${matchedWeak.join(', ')}`;
    } else {
      reason += p.tags.slice(0, 2).join(', ');
    }

    return {
      problemId: `${p.contestId}_${p.index}`,
      problemName: p.name,
      rating: p.rating ?? 0,
      tags: p.tags,
      url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
      reason,
      priority,
    };
  });

  scored.sort((a, b) => b.priority - a.priority);
  return scored.slice(0, 20);
}

export async function saveAndGetRecommendations(
  handle: string,
  targetRating: number
): Promise<Recommendation[]> {
  const user = await prisma.user.findUnique({ where: { handle } });
  if (!user) throw new Error('User not found');

  logger.info(`Generating recommendations for ${handle} → ${targetRating}`);
  const recs = await generateRecommendations(handle, targetRating);

  await prisma.problemRecommendation.deleteMany({ where: { userId: user.id } });
  await prisma.problemRecommendation.createMany({
    data: recs.map((r) => ({
      userId: user.id,
      handle,
      problemId: r.problemId,
      problemName: r.problemName,
      rating: r.rating,
      tags: r.tags,
      url: r.url,
      reason: r.reason,
      priority: Math.round(r.priority * 100),
    })),
  });

  return recs;
}

export async function getStoredRecommendations(
  handle: string,
  showSolved = false
): Promise<Recommendation[]> {
  const user = await prisma.user.findUnique({ where: { handle } });
  if (!user) return [];

  const stored = await prisma.problemRecommendation.findMany({
    where: { userId: user.id, ...(showSolved ? {} : { solved: false }) },
    orderBy: { priority: 'desc' },
  });

  return stored.map((r) => ({
    problemId: r.problemId,
    problemName: r.problemName,
    rating: r.rating,
    tags: r.tags,
    url: r.url,
    reason: r.reason,
    priority: r.priority,
  }));
}
