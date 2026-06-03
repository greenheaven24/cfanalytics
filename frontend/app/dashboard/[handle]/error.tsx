'use client';
import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string; status?: number };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('[DashboardError]', error);
    }
  }, [error]);

  const is404 =
    error.status === 404 ||
    error.message.toLowerCase().includes('not found') ||
    error.message.toLowerCase().includes('handles');

  const isTimeout = error.message.toLowerCase().includes('timed out');
  const isRateLimit = error.message.toLowerCase().includes('too many');

  let title = 'Something went wrong';
  let icon = '⚠️';
  let message = error.message;

  if (is404) { title = 'Handle not found'; icon = '🔍'; message = `The Codeforces handle you entered doesn't exist. Check the spelling and try again.`; }
  else if (isTimeout) { title = 'Request timed out'; icon = '⏱️'; message = 'The Codeforces API took too long to respond. Please try again in a moment.'; }
  else if (isRateLimit) { title = 'Too many requests'; icon = '🚦'; message = "You've hit the rate limit. Please wait a minute before trying again."; }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
      <div className="text-5xl" role="img" aria-label={title}>{icon}</div>
      <h2 className="text-xl font-semibold text-[var(--text)]">{title}</h2>
      <p className="text-sm text-[var(--text-muted)] max-w-sm">{message}</p>
      {error.digest && process.env.NODE_ENV === 'development' && (
        <p className="text-xs font-mono text-[var(--text-muted)] opacity-50">digest: {error.digest}</p>
      )}
      <div className="flex gap-3 mt-2">
        <Button variant="secondary" onClick={() => window.history.back()}>
          ← Go back
        </Button>
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
