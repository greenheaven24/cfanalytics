import prisma from '../lib/prisma';
import * as CF from './codeforces.service';
import { logger } from '../utils/logger';
import type {
  RatingBucket,
  TagAnalysis,
  ActivityDay,
  ContestSummary,
  ProfileStats,
} from '../types/analysis.types';

const CACHE_TTL_MS = (Number(process.env.CACHE_TTL_HOURS) || 1) * 60 * 60 * 1000;

export async function getOrRefreshProfile(handle: string, force = false): Promise<ProfileStats> {
  const existingUser = await prisma.user.findUnique({
    where: { handle },
    include: { profile: true },
  });

  const now = new Date();
  const isStale =
    !existingUser?.profile ||
    now.getTime() - existingUser.profile.cachedAt.getTime() > CACHE_TTL_MS;

  if (!force && !isStale && existingUser?.profile) {
    logger.debug(`Profile cache hit: ${handle}`);
    return toProfileStats(existingUser.profile);
  }

  logger.info(`Refreshing profile from CF API: ${handle}`);
  const [cfUser, submissions, ratingHistory] = await Promise.all([
    CF.getUserInfo(handle),
    CF.getUserSubmissions(handle),
    CF.getUserRatingHistory(handle),
  ]);

  const acceptedSubs = submissions.filter((s) => s.verdict === 'OK');
  const uniqueSolved = new Set(
    acceptedSubs.map((s) => `${s.problem.contestId ?? 0}-${s.problem.index}`)
  );
  const acceptanceRate =
    submissions.length > 0 ? acceptedSubs.length / submissions.length : 0;

  const user = await prisma.user.upsert({
    where: { handle },
    create: { handle },
    update: {},
  });

  const profile = await prisma.cFProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      handle,
      rating: cfUser.rating ?? null,
      maxRating: cfUser.maxRating ?? null,
      rank: cfUser.rank ?? null,
      maxRank: cfUser.maxRank ?? null,
      avatar: cfUser.avatar ?? null,
      country: cfUser.country ?? null,
      organization: cfUser.organization ?? null,
      contribution: cfUser.contribution,
      registrationTime: cfUser.registrationTimeSeconds
        ? new Date(cfUser.registrationTimeSeconds * 1000)
        : null,
      lastOnlineTime: cfUser.lastOnlineTimeSeconds
        ? new Date(cfUser.lastOnlineTimeSeconds * 1000)
        : null,
      totalSolved: uniqueSolved.size,
      totalSubmissions: submissions.length,
      contestCount: ratingHistory.length,
      acceptanceRate,
      cachedAt: now,
    },
    update: {
      rating: cfUser.rating ?? null,
      maxRating: cfUser.maxRating ?? null,
      rank: cfUser.rank ?? null,
      maxRank: cfUser.maxRank ?? null,
      avatar: cfUser.avatar ?? null,
      country: cfUser.country ?? null,
      organization: cfUser.organization ?? null,
      contribution: cfUser.contribution,
      lastOnlineTime: cfUser.lastOnlineTimeSeconds
        ? new Date(cfUser.lastOnlineTimeSeconds * 1000)
        : null,
      totalSolved: uniqueSolved.size,
      totalSubmissions: submissions.length,
      contestCount: ratingHistory.length,
      acceptanceRate,
      cachedAt: now,
    },
  });

  await syncSubmissions(profile.id, submissions);
  await syncContestHistory(profile.id, ratingHistory);
  await computeAndSaveTagStats(profile.id);
  await computeAndSaveRatingStats(profile.id);

  return toProfileStats(profile);
}

async function syncSubmissions(
  profileId: string,
  submissions: Awaited<ReturnType<typeof CF.getUserSubmissions>>
) {
  logger.debug(`Syncing ${submissions.length} submissions for profile ${profileId}`);
  const existingIds = new Set(
    (await prisma.submission.findMany({ where: { profileId }, select: { cfId: true } })).map(
      (s) => s.cfId.toString()
    )
  );

  const newSubs = submissions.filter((s) => !existingIds.has(s.id.toString()));
  if (newSubs.length === 0) return;

  await prisma.submission.createMany({
    data: newSubs.map((s) => ({
      cfId: BigInt(s.id),
      profileId,
      contestId: s.contestId ?? null,
      problemIndex: s.problem.index,
      problemName: s.problem.name,
      problemRating: s.problem.rating ?? null,
      tags: s.problem.tags,
      verdict: s.verdict ?? 'UNKNOWN',
      language: s.programmingLanguage,
      timeConsumed: s.timeConsumedMillis,
      memoryConsumed: Math.round(s.memoryConsumedBytes / 1024),
      submittedAt: new Date(s.creationTimeSeconds * 1000),
    })),
    skipDuplicates: true,
  });
  logger.debug(`Inserted ${newSubs.length} new submissions`);
}

async function syncContestHistory(
  profileId: string,
  history: Awaited<ReturnType<typeof CF.getUserRatingHistory>>
) {
  for (const c of history) {
    await prisma.contestHistory.upsert({
      where: { profileId_cfId: { profileId, cfId: c.contestId } },
      create: {
        profileId,
        cfId: c.contestId,
        contestName: c.contestName,
        rank: c.rank,
        oldRating: c.oldRating,
        newRating: c.newRating,
        ratingChange: c.newRating - c.oldRating,
        participatedAt: new Date(c.ratingUpdateTimeSeconds * 1000),
      },
      update: {
        rank: c.rank,
        oldRating: c.oldRating,
        newRating: c.newRating,
        ratingChange: c.newRating - c.oldRating,
      },
    });
  }
}

async function computeAndSaveTagStats(profileId: string) {
  const subs = await prisma.submission.findMany({ where: { profileId } });
  const tagMap = new Map<
    string,
    { solved: Set<string>; attempted: Set<string>; ratings: number[] }
  >();

  for (const sub of subs) {
    const key = `${sub.contestId}-${sub.problemIndex}`;
    for (const tag of sub.tags) {
      if (!tagMap.has(tag)) tagMap.set(tag, { solved: new Set(), attempted: new Set(), ratings: [] });
      const entry = tagMap.get(tag)!;
      entry.attempted.add(key);
      if (sub.verdict === 'OK') {
        entry.solved.add(key);
        if (sub.problemRating) entry.ratings.push(sub.problemRating);
      }
    }
  }

  for (const [tag, data] of tagMap) {
    const avgRating = data.ratings.length > 0
      ? data.ratings.reduce((a, b) => a + b, 0) / data.ratings.length
      : 0;
    const successRate = data.attempted.size > 0 ? data.solved.size / data.attempted.size : 0;

    await prisma.tagStat.upsert({
      where: { profileId_tag: { profileId, tag } },
      create: { profileId, tag, solved: data.solved.size, attempted: data.attempted.size, avgRating, successRate },
      update: { solved: data.solved.size, attempted: data.attempted.size, avgRating, successRate },
    });
  }
}

async function computeAndSaveRatingStats(profileId: string) {
  const subs = await prisma.submission.findMany({
    where: { profileId, problemRating: { not: null } },
  });

  const bucketMap = new Map<number, { solved: Set<string>; attempted: Set<string> }>();

  for (const sub of subs) {
    const bucket = Math.floor(sub.problemRating! / 100) * 100;
    const key = `${sub.contestId}-${sub.problemIndex}`;
    if (!bucketMap.has(bucket)) bucketMap.set(bucket, { solved: new Set(), attempted: new Set() });
    const entry = bucketMap.get(bucket)!;
    entry.attempted.add(key);
    if (sub.verdict === 'OK') entry.solved.add(key);
  }

  for (const [bucket, data] of bucketMap) {
    const successRate = data.attempted.size > 0 ? data.solved.size / data.attempted.size : 0;
    await prisma.ratingStat.upsert({
      where: { profileId_ratingBucket: { profileId, ratingBucket: bucket } },
      create: { profileId, ratingBucket: bucket, solved: data.solved.size, attempted: data.attempted.size, successRate },
      update: { solved: data.solved.size, attempted: data.attempted.size, successRate },
    });
  }
}

export async function getRatingDistribution(handle: string): Promise<RatingBucket[]> {
  const profile = await prisma.cFProfile.findUnique({ where: { handle } });
  if (!profile) throw new Error('Profile not found');

  const stats = await prisma.ratingStat.findMany({
    where: { profileId: profile.id },
    orderBy: { ratingBucket: 'asc' },
  });

  return stats.map((s) => ({
    rating: s.ratingBucket,
    solved: s.solved,
    attempted: s.attempted,
    successRate: s.successRate,
  }));
}

export async function getTopicAnalysis(handle: string): Promise<TagAnalysis[]> {
  const profile = await prisma.cFProfile.findUnique({ where: { handle } });
  if (!profile) throw new Error('Profile not found');

  const stats = await prisma.tagStat.findMany({
    where: { profileId: profile.id },
    orderBy: { solved: 'desc' },
  });

  return stats.map((s) => ({
    tag: s.tag,
    solved: s.solved,
    attempted: s.attempted,
    avgRating: s.avgRating,
    successRate: s.successRate,
  }));
}

export async function getActivityHeatmap(
  handle: string,
  period: '30d' | '6m' | 'all'
): Promise<ActivityDay[]> {
  const profile = await prisma.cFProfile.findUnique({ where: { handle } });
  if (!profile) throw new Error('Profile not found');

  const cutoff = new Date();
  if (period === '30d') cutoff.setDate(cutoff.getDate() - 30);
  else if (period === '6m') cutoff.setMonth(cutoff.getMonth() - 6);
  else cutoff.setFullYear(2000);

  const [subs, contests] = await Promise.all([
    prisma.submission.findMany({
      where: { profileId: profile.id, submittedAt: { gte: cutoff } },
      select: { submittedAt: true, verdict: true },
    }),
    prisma.contestHistory.findMany({
      where: { profileId: profile.id, participatedAt: { gte: cutoff } },
      select: { participatedAt: true },
    }),
  ]);

  const dayMap = new Map<string, ActivityDay>();
  const contestDays = new Set(contests.map((c) => c.participatedAt.toISOString().slice(0, 10)));

  for (const sub of subs) {
    const date = sub.submittedAt.toISOString().slice(0, 10);
    if (!dayMap.has(date)) {
      dayMap.set(date, { date, submissions: 0, accepted: 0, contestParticipation: false });
    }
    const day = dayMap.get(date)!;
    day.submissions++;
    if (sub.verdict === 'OK') day.accepted++;
    if (contestDays.has(date)) day.contestParticipation = true;
  }

  return Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export async function getContestSummary(handle: string): Promise<ContestSummary> {
  const profile = await prisma.cFProfile.findUnique({ where: { handle } });
  if (!profile) throw new Error('Profile not found');

  const contests = await prisma.contestHistory.findMany({
    where: { profileId: profile.id },
    orderBy: { participatedAt: 'asc' },
  });

  if (contests.length === 0) {
    return {
      totalContests: 0,
      bestRank: 0,
      worstRank: 0,
      avgRank: 0,
      bestRatingGain: 0,
      worstRatingLoss: 0,
      currentRating: profile.rating ?? 0,
      maxRating: profile.maxRating ?? 0,
      trend: [],
    };
  }

  const ranked = contests.filter((c) => c.rank !== null);
  const avgRank =
    ranked.length > 0
      ? ranked.reduce((acc, c) => acc + (c.rank ?? 0), 0) / ranked.length
      : 0;

  return {
    totalContests: contests.length,
    bestRank: Math.min(...ranked.map((c) => c.rank!)),
    worstRank: Math.max(...ranked.map((c) => c.rank!)),
    avgRank: Math.round(avgRank),
    bestRatingGain: Math.max(...contests.map((c) => c.ratingChange ?? 0)),
    worstRatingLoss: Math.min(...contests.map((c) => c.ratingChange ?? 0)),
    currentRating: profile.rating ?? 0,
    maxRating: profile.maxRating ?? 0,
    trend: contests.map((c) => ({
      contestId: c.cfId,
      name: c.contestName,
      rank: c.rank ?? 0,
      oldRating: c.oldRating ?? 0,
      newRating: c.newRating ?? 0,
      ratingChange: c.ratingChange ?? 0,
      date: c.participatedAt.toISOString(),
    })),
  };
}

function toProfileStats(profile: {
  handle: string;
  rating: number | null;
  maxRating: number | null;
  rank: string | null;
  maxRank: string | null;
  avatar: string | null;
  country: string | null;
  organization: string | null;
  totalSolved: number;
  totalSubmissions: number;
  contestCount: number;
  acceptanceRate: number;
  registrationTime: Date | null;
  lastOnlineTime: Date | null;
  cachedAt: Date;
}): ProfileStats {
  return {
    handle: profile.handle,
    rating: profile.rating,
    maxRating: profile.maxRating,
    rank: profile.rank,
    maxRank: profile.maxRank,
    avatar: profile.avatar,
    country: profile.country,
    organization: profile.organization,
    totalSolved: profile.totalSolved,
    totalSubmissions: profile.totalSubmissions,
    contestCount: profile.contestCount,
    acceptanceRate: profile.acceptanceRate,
    registrationTime: profile.registrationTime,
    lastOnlineTime: profile.lastOnlineTime,
    cachedAt: profile.cachedAt,
  };
}
