'use client';
import { useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { WeaknessItem } from '@/types';

const severityVariant = {
  high: 'danger',
  medium: 'warning',
  low: 'info',
} as const;

const severityIcon = { high: '🔴', medium: '🟡', low: '🔵' };

export function WeaknessReport({ weaknesses }: { weaknesses: WeaknessItem[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (weaknesses.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Weakness Analysis</CardTitle>
        </CardHeader>
        <p className="text-sm text-green-400">
          ✅ No significant weaknesses detected. Keep up the great work!
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weakness Analysis</CardTitle>
        <span className="text-xs text-[var(--text-muted)]">{weaknesses.length} detected</span>
      </CardHeader>
      <div className="space-y-3">
        {weaknesses.map((w) => (
          <div
            key={w.id}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] overflow-hidden"
          >
            <button
              onClick={() => setExpanded(expanded === w.id ? null : w.id)}
              className="flex w-full items-center justify-between p-3 text-left"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span>{severityIcon[w.severity]}</span>
                <span className="text-sm font-medium text-[var(--text)] truncate">{w.title}</span>
                <Badge variant={severityVariant[w.severity]}>{w.severity}</Badge>
              </div>
              <span className="text-[var(--text-muted)] ml-2 shrink-0">
                {expanded === w.id ? '▲' : '▼'}
              </span>
            </button>
            {expanded === w.id && (
              <div className="px-3 pb-3 space-y-1.5 border-t border-[var(--border)] pt-2">
                <p className="text-sm text-[var(--text-muted)]">{w.description}</p>
                {w.metric && (
                  <p className="text-xs font-mono text-violet-400">{w.metric}</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
