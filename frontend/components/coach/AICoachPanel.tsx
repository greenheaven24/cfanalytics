'use client';
import { useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { RoadmapView } from './RoadmapView';
import { api } from '@/lib/api';
import type { CoachingReport } from '@/types';

interface Props {
  handle: string;
  currentRating: number | null;
  initialReport?: CoachingReport | null;
}

export function AICoachPanel({ handle, currentRating, initialReport }: Props) {
  const [targetRating, setTargetRating] = useState(
    initialReport?.targetRating?.toString() ?? String(Math.min((currentRating ?? 1200) + 400, 4000))
  );
  const [report, setReport] = useState<CoachingReport | null>(initialReport ?? null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    const target = parseInt(targetRating, 10);
    if (isNaN(target) || target < 800 || target > 4000) {
      setError('Target rating must be between 800 and 4000');
      return;
    }
    if (currentRating && target <= currentRating) {
      setError('Target rating must be higher than your current rating');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const result = await api.coach.generate(handle, target);
      setReport(result);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>🤖 AI Rating Coach</CardTitle>
      </CardHeader>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <span>Current:</span>
          <span className="font-semibold text-violet-400">{currentRating ?? 'Unrated'}</span>
          <span className="text-[var(--border)]">→</span>
          <span>Target:</span>
        </div>
        <div className="flex gap-2 flex-1 max-w-xs">
          <Input
            type="number"
            value={targetRating}
            onChange={(e) => setTargetRating(e.target.value)}
            placeholder="e.g. 1600"
            min={800}
            max={4000}
            className="flex-1"
            error={error ?? undefined}
          />
          <Button onClick={generate} loading={loading} disabled={loading}>
            {loading ? 'Generating…' : report ? 'Regenerate' : 'Generate Plan'}
          </Button>
        </div>
      </div>

      {loading && (
        <div
          className="flex flex-col items-center justify-center py-16 gap-4"
          aria-live="polite"
          aria-busy="true"
          role="status"
        >
          <div className="relative h-12 w-12" aria-hidden="true">
            <div className="absolute inset-0 rounded-full border-4 border-violet-900" />
            <div className="absolute inset-0 rounded-full border-4 border-t-violet-500 animate-spin" />
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Analyzing your profile and generating personalized coaching plan…
          </p>
          <p className="text-xs text-[var(--text-muted)] opacity-60">
            This may take 10–30 seconds
          </p>
        </div>
      )}

      {!loading && !report && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <div className="text-5xl">🎯</div>
          <p className="text-sm text-[var(--text-muted)] max-w-sm">
            Set your target rating and click &quot;Generate Plan&quot; to receive an AI-powered
            personalized roadmap, weekly schedule, and practice recommendations.
          </p>
        </div>
      )}

      {!loading && report && <RoadmapView report={report} />}
    </Card>
  );
}
