import type {
  ProfileStats,
  RatingBucket,
  TagAnalysis,
  ActivityDay,
  ContestSummary,
  WeaknessItem,
  CoachingReport,
  ProblemRecommendation,
  ActivityPeriod,
} from '@/types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

// Long-running endpoints (AI generation, first-time profile sync) get 120s
const AI_TIMEOUT_MS = 120_000;
const DEFAULT_TIMEOUT_MS = 30_000;

async function apiFetch<T>(
  path: string,
  init?: RequestInit & { timeoutMs?: number }
): Promise<T> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, ...fetchInit } = init ?? {};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...fetchInit,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
      const message = (err as { error?: string }).error ?? `HTTP ${res.status}`;
      const error = new Error(message) as Error & { status: number };
      error.status = res.status;
      throw error;
    }

    return res.json() as Promise<T>;
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  profile: {
    get: (handle: string) => apiFetch<ProfileStats>(`/profile/${handle}`),
    refresh: (handle: string) =>
      apiFetch<ProfileStats>(`/profile/${handle}/refresh`, { timeoutMs: 60_000 }),
  },
  analysis: {
    rating: (handle: string) => apiFetch<RatingBucket[]>(`/analysis/${handle}/rating`),
    topics: (handle: string) => apiFetch<TagAnalysis[]>(`/analysis/${handle}/topics`),
    activity: (handle: string, period: ActivityPeriod = '30d') =>
      apiFetch<ActivityDay[]>(`/analysis/${handle}/activity?period=${period}`),
    contests: (handle: string) => apiFetch<ContestSummary>(`/analysis/${handle}/contests`),
    weaknesses: (handle: string) => apiFetch<WeaknessItem[]>(`/analysis/${handle}/weaknesses`),
  },
  coach: {
    generate: (handle: string, targetRating: number) =>
      apiFetch<CoachingReport>(`/coach/${handle}/generate`, {
        method: 'POST',
        body: JSON.stringify({ targetRating }),
        timeoutMs: AI_TIMEOUT_MS,
      }),
    getLatest: (handle: string) =>
      apiFetch<CoachingReport>(`/coach/${handle}/report`),
  },
  recommendations: {
    generate: (handle: string, targetRating: number) =>
      apiFetch<ProblemRecommendation[]>(`/recommendations/${handle}/generate`, {
        method: 'POST',
        body: JSON.stringify({ targetRating }),
        timeoutMs: AI_TIMEOUT_MS,
      }),
    get: (handle: string, showSolved = false) =>
      apiFetch<ProblemRecommendation[]>(`/recommendations/${handle}?solved=${showSolved}`),
  },
};
