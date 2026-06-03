'use client';
import { useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ProblemCard } from './ProblemCard';
import { api } from '@/lib/api';
import type { ProblemRecommendation } from '@/types';

interface Props {
  handle: string;
  currentRating: number | null;
}

export function ProblemRecommendations({ handle, currentRating }: Props) {
  const [problems, setProblems] = useState<ProblemRecommendation[]>([]);
  const [target, setTarget] = useState(
    String(Math.min((currentRating ?? 1200) + 400, 4000))
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  async function generate() {
    const t = parseInt(target, 10);
    if (isNaN(t)) { setError('Invalid rating'); return; }
    setError(null);
    setLoading(true);
    try {
      const result = await api.recommendations.generate(handle, t);
      setProblems(result);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const filtered = problems.filter(
    (p) =>
      !filter ||
      p.problemName.toLowerCase().includes(filter.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>📚 Problem Recommendations</CardTitle>
      </CardHeader>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex gap-2 items-end">
          <Input
            label="Target Rating"
            type="number"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-28"
            error={error ?? undefined}
          />
          <Button onClick={generate} loading={loading} size="md">
            {loading ? 'Loading…' : 'Find Problems'}
          </Button>
        </div>
        {problems.length > 0 && (
          <Input
            placeholder="Filter by name or tag…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="max-w-xs"
          />
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12 text-sm text-[var(--text-muted)]" aria-live="polite" role="status">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-violet-500 border-t-transparent mr-3" aria-hidden="true" />
          Fetching Codeforces problemset and matching…
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
          <div className="text-4xl">🔍</div>
          <p className="text-sm text-[var(--text-muted)]">
            {problems.length === 0
              ? 'Set a target rating and click "Find Problems" to get personalized recommendations.'
              : 'No problems match your filter.'}
          </p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <>
          <p className="text-xs text-[var(--text-muted)] mb-3">{filtered.length} problems found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((p) => (
              <ProblemCard key={p.problemId} problem={p} />
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
