import axios, { AxiosError } from 'axios';
import NodeCache from 'node-cache';
import { RequestQueue } from '../utils/rateLimit';
import { logger } from '../utils/logger';
import type {
  CFUser,
  CFSubmission,
  CFRatingChange,
  CFApiResponse,
  CFProblemsetResponse,
  CFProblem,
} from '../types/codeforces.types';

const CF_BASE = 'https://codeforces.com/api';
const problemsetCache = new NodeCache({ stdTTL: 86_400 }); // 24 h
const queue = new RequestQueue(600);

const MAX_RETRIES = 3;

async function cfGet<T>(
  path: string,
  params?: Record<string, string | number>,
  attempt = 1
): Promise<T> {
  return queue.enqueue(async () => {
    try {
      const { data } = await axios.get<CFApiResponse<T>>(`${CF_BASE}${path}`, {
        params,
        timeout: 15_000,
      });
      if (data.status !== 'OK' || data.result === undefined) {
        const msg = data.comment ?? 'Codeforces API error';
        // CF returns "handles: User with handle <x> not found" for invalid handles
        if (msg.toLowerCase().includes('not found') || msg.toLowerCase().includes('not exist')) {
          const err = new Error(msg) as Error & { statusCode: number };
          err.statusCode = 404;
          throw err;
        }
        throw new Error(msg);
      }
      return data.result;
    } catch (err) {
      if (err instanceof AxiosError) {
        const status = err.response?.status;
        // Don't retry 4xx — only retry transient 5xx / network errors
        if (status && status >= 400 && status < 500) throw err;
        if (attempt < MAX_RETRIES) {
          const delay = 1000 * attempt;
          logger.warn(`CF API ${path} failed (attempt ${attempt}/${MAX_RETRIES}), retrying in ${delay}ms`);
          await new Promise((r) => setTimeout(r, delay));
          return cfGet<T>(path, params, attempt + 1);
        }
      }
      throw err;
    }
  });
}

export async function getUserInfo(handle: string): Promise<CFUser> {
  logger.debug(`CF getUserInfo: ${handle}`);
  const users = await cfGet<CFUser[]>('/user.info', { handles: handle });
  if (!users || users.length === 0) {
    const err = new Error(`Codeforces handle "${handle}" not found`) as Error & { statusCode: number };
    err.statusCode = 404;
    throw err;
  }
  return users[0];
}

export async function getUserSubmissions(handle: string, count = 10_000): Promise<CFSubmission[]> {
  logger.debug(`CF getUserSubmissions: ${handle} (max ${count})`);
  try {
    return await cfGet<CFSubmission[]>('/user.status', { handle, count });
  } catch (err) {
    // Submissions endpoint can 404 for users with 0 submissions — return empty
    if ((err as Error & { statusCode?: number }).statusCode === 404) return [];
    throw err;
  }
}

export async function getUserRatingHistory(handle: string): Promise<CFRatingChange[]> {
  logger.debug(`CF getUserRatingHistory: ${handle}`);
  try {
    return await cfGet<CFRatingChange[]>('/user.rating', { handle });
  } catch (err) {
    // Unrated users return an error — treat as empty history
    const msg = (err as Error).message.toLowerCase();
    if (msg.includes('not participated') || msg.includes('unrated')) return [];
    throw err;
  }
}

export async function getProblemset(): Promise<CFProblem[]> {
  const cached = problemsetCache.get<CFProblem[]>('problemset');
  if (cached) return cached;

  logger.debug('CF getProblemset (fetching fresh)');
  const result = await cfGet<CFProblemsetResponse>('/problemset.problems');
  problemsetCache.set('problemset', result.problems);
  return result.problems;
}
