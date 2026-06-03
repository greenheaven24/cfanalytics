import prisma from '../lib/prisma';
import type { WeaknessItem } from '../types/analysis.types';

export async function detectWeaknesses(handle: string): Promise<WeaknessItem[]> {
  const profile = await prisma.cFProfile.findUnique({
    where: { handle },
    include: { tagStats: true, ratingStats: true, contestHistory: true, submissions: true },
  });

  if (!profile) throw new Error('Profile not found');

  const weaknesses: WeaknessItem[] = [];

  // 1. Rating ceiling gap
  const sortedBuckets = profile.ratingStats.sort((a, b) => a.ratingBucket - b.ratingBucket);
  for (let i = 0; i < sortedBuckets.length - 2; i++) {
    const current = sortedBuckets[i];
    const next = sortedBuckets[i + 2];
    if (current.solved >= 10 && next && next.solved <= 2) {
      weaknesses.push({
        id: 'rating-ceiling',
        title: `Ceiling at ${current.ratingBucket} rating`,
        description: `You solve many ${current.ratingBucket} problems but rarely attempt ${next.ratingBucket}+ problems. Push beyond your comfort zone.`,
        severity: 'high',
        metric: `${current.solved} solved at ${current.ratingBucket}, only ${next.solved} at ${next.ratingBucket}`,
      });
      break;
    }
  }

  // 2. Weak tags (low success rate or few solved)
  const weakTags = profile.tagStats.filter(
    (t) => (t.successRate < 0.4 && t.attempted >= 5) || (t.solved < 5 && t.attempted >= 8)
  );
  for (const tag of weakTags.slice(0, 3)) {
    weaknesses.push({
      id: `weak-tag-${tag.tag}`,
      title: `Weak in ${tag.tag}`,
      description: `Your success rate in ${tag.tag} problems is ${(tag.successRate * 100).toFixed(0)}%. Targeted practice in this area will improve your versatility.`,
      severity: tag.successRate < 0.25 ? 'high' : 'medium',
      metric: `${tag.solved}/${tag.attempted} solved (${(tag.successRate * 100).toFixed(0)}% success)`,
    });
  }

  // 3. Low contest participation
  const now = new Date();
  const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const recentContests = profile.contestHistory.filter(
    (c) => c.participatedAt >= threeMonthsAgo
  );
  if (recentContests.length < 3) {
    weaknesses.push({
      id: 'low-contest-participation',
      title: 'Low Contest Participation',
      description: `You have only participated in ${recentContests.length} contest(s) in the last 3 months. Regular contest participation is essential for rating improvement.`,
      severity: recentContests.length === 0 ? 'high' : 'medium',
      metric: `${recentContests.length} contests in last 90 days`,
    });
  }

  // 4. High WA rate
  const total = profile.submissions.length;
  const waCount = profile.submissions.filter((s) => s.verdict === 'WRONG_ANSWER').length;
  const accepted = profile.submissions.filter((s) => s.verdict === 'OK').length;
  if (accepted > 0 && waCount / accepted > 3) {
    weaknesses.push({
      id: 'high-wa-rate',
      title: 'High Wrong Answer Rate',
      description: `You average ${(waCount / accepted).toFixed(1)} wrong answers per accepted solution. Slow down and test edge cases before submitting.`,
      severity: 'medium',
      metric: `${waCount} WA for ${accepted} accepted`,
    });
  }

  // 5. Rating stagnation
  if (profile.contestHistory.length >= 5) {
    const lastFive = [...profile.contestHistory]
      .sort((a, b) => b.participatedAt.getTime() - a.participatedAt.getTime())
      .slice(0, 5);
    const ratingDelta =
      (lastFive[0].newRating ?? 0) - (lastFive[lastFive.length - 1].oldRating ?? 0);
    if (Math.abs(ratingDelta) < 50) {
      weaknesses.push({
        id: 'stagnation',
        title: 'Rating Stagnation',
        description: `Your rating has changed by only ${ratingDelta} over your last 5 contests. Consider changing your practice strategy.`,
        severity: 'medium',
        metric: `${ratingDelta > 0 ? '+' : ''}${ratingDelta} over last 5 contests`,
      });
    }
  }

  // 6. No practice streak (no submissions in last 7 days)
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const recentSubs = profile.submissions.filter((s) => s.submittedAt >= sevenDaysAgo);
  if (total > 50 && recentSubs.length === 0) {
    weaknesses.push({
      id: 'inactive',
      title: 'No Recent Practice',
      description: 'You have not submitted any solutions in the last 7 days. Consistent daily practice is key to improvement.',
      severity: 'low',
      metric: '0 submissions in last 7 days',
    });
  }

  return weaknesses;
}
