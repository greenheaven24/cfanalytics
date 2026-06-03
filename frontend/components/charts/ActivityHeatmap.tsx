'use client';
import { useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { ActivityDay, ActivityPeriod } from '@/types';

interface Props {
  data: ActivityDay[];
  period: ActivityPeriod;
  onPeriodChange: (p: ActivityPeriod) => void;
}

function getColor(count: number, max: number): string {
  if (count === 0) return '#1e1e2a';
  const intensity = Math.min(count / Math.max(max * 0.6, 1), 1);
  if (intensity < 0.25) return '#3b1f6e';
  if (intensity < 0.5) return '#5c2fa0';
  if (intensity < 0.75) return '#7c3fd4';
  return '#9f6ff0';
}

function buildGrid(days: ActivityDay[]) {
  if (days.length === 0) return { weeks: [], months: [] };

  const firstDate = new Date(days[0].date);
  const lastDate = new Date(days[days.length - 1].date);
  const dayMap = new Map(days.map((d) => [d.date, d]));

  // Pad to Sunday
  const startDay = new Date(firstDate);
  startDay.setDate(startDay.getDate() - startDay.getDay());

  const weeks: (ActivityDay | null)[][] = [];
  let current = new Date(startDay);
  const months: Array<{ label: string; col: number }> = [];
  let lastMonth = -1;
  let weekIndex = 0;

  while (current <= lastDate) {
    const week: (ActivityDay | null)[] = [];
    for (let d = 0; d < 7; d++) {
      const dateStr = current.toISOString().slice(0, 10);
      const month = current.getMonth();
      if (d === 0 && month !== lastMonth) {
        months.push({
          label: current.toLocaleDateString('en-US', { month: 'short' }),
          col: weekIndex,
        });
        lastMonth = month;
      }
      week.push(dayMap.get(dateStr) ?? null);
      current.setDate(current.getDate() + 1);
    }
    weeks.push(week);
    weekIndex++;
  }
  return { weeks, months };
}

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function ActivityHeatmap({ data, period, onPeriodChange }: Props) {
  const [tooltip, setTooltip] = useState<{ day: ActivityDay; x: number; y: number } | null>(null);
  const maxCount = Math.max(...data.map((d) => d.submissions), 1);
  const { weeks, months } = buildGrid(data);
  const totalAccepted = data.reduce((s, d) => s + d.accepted, 0);
  const activeDays = data.filter((d) => d.submissions > 0).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Heatmap</CardTitle>
        <div className="flex gap-1">
          {(['30d', '6m', 'all'] as ActivityPeriod[]).map((p) => (
            <Button
              key={p}
              variant={period === p ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => onPeriodChange(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      </CardHeader>

      <div className="flex gap-3 mb-3 text-xs text-[var(--text-muted)]">
        <span>✅ {totalAccepted} accepted</span>
        <span>📅 {activeDays} active days</span>
      </div>

      <div className="overflow-x-auto">
        <div className="relative inline-block min-w-full">
          {/* Month labels */}
          <div className="flex mb-1 pl-6">
            {months.map((m, i) => (
              <div
                key={i}
                className="text-[10px] text-[var(--text-muted)] absolute"
                style={{ left: `${24 + m.col * 14}px` }}
              >
                {m.label}
              </div>
            ))}
          </div>
          <div style={{ paddingTop: 14 }} />

          <div className="flex gap-0.5">
            {/* Day labels */}
            <div className="flex flex-col gap-0.5 mr-1">
              {DAY_LABELS.map((d, i) => (
                <div key={i} className="h-[12px] w-4 text-[9px] text-[var(--text-muted)] flex items-center justify-end">
                  {i % 2 === 1 ? d : ''}
                </div>
              ))}
            </div>

            {/* Grid */}
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-0.5">
                {week.map((day, di) => (
                  <div
                    key={di}
                    className="h-[12px] w-[12px] rounded-[2px] cursor-pointer transition-opacity hover:opacity-80 relative"
                    style={{ backgroundColor: day ? getColor(day.submissions, maxCount) : '#1e1e2a' }}
                    onMouseEnter={(e) => {
                      if (day) {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setTooltip({ day, x: rect.left, y: rect.top });
                      }
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-1 mt-3 text-[10px] text-[var(--text-muted)]">
            <span>Less</span>
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <div
                key={v}
                className="h-[10px] w-[10px] rounded-[2px]"
                style={{ backgroundColor: getColor(v * maxCount, maxCount) }}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>

      {/* Floating tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 pointer-events-none rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-xs shadow-xl"
          style={{ left: tooltip.x + 16, top: tooltip.y - 60 }}
        >
          <p className="font-semibold text-[var(--text)] mb-1">{tooltip.day.date}</p>
          <p>{tooltip.day.submissions} submissions</p>
          <p>{tooltip.day.accepted} accepted</p>
          {tooltip.day.contestParticipation && (
            <p className="text-violet-400">Contest day 🏅</p>
          )}
        </div>
      )}
    </Card>
  );
}
