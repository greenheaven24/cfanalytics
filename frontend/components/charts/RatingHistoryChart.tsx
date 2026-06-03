'use client';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import type { ContestSummary } from '@/types';

interface Props {
  data: ContestSummary;
}

const RANK_THRESHOLDS = [
  { rating: 1200, label: 'Pupil', color: '#22c55e' },
  { rating: 1400, label: 'Specialist', color: '#06b6d4' },
  { rating: 1600, label: 'Expert', color: '#3b82f6' },
  { rating: 1900, label: 'Candidate Master', color: '#8b5cf6' },
  { rating: 2100, label: 'Master', color: '#fb923c' },
  { rating: 2300, label: 'International Master', color: '#f97316' },
  { rating: 2400, label: 'Grandmaster', color: '#ef4444' },
];

export function RatingHistoryChart({ data }: Props) {
  const chartData = data.trend.map((c) => ({
    date: new Date(c.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    rating: c.newRating,
    name: c.name,
    change: c.ratingChange,
    rank: c.rank,
  }));

  const minRating = Math.max(0, Math.min(...data.trend.map((c) => c.newRating)) - 100);
  const maxRating = Math.max(...data.trend.map((c) => c.newRating)) + 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rating History</CardTitle>
        <div className="flex gap-4 text-xs text-[var(--text-muted)]">
          <span>Peak: <span className="text-orange-400 font-semibold">{data.maxRating}</span></span>
          <span>Current: <span className="text-violet-400 font-semibold">{data.currentRating}</span></span>
        </div>
      </CardHeader>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
          <XAxis
            dataKey="date"
            tick={{ fill: '#8888aa', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={[minRating, maxRating]}
            tick={{ fill: '#8888aa', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              background: '#16161d',
              border: '1px solid #2a2a3a',
              borderRadius: 8,
              color: '#e2e2f0',
              fontSize: 12,
            }}
            formatter={(value, _name, item) => {
              const payload = (item as { payload?: { change: number } }).payload;
              return [
                <span key="v">
                  {value as number}{' '}
                  <span className={payload?.change != null && payload.change >= 0 ? 'text-green-400' : 'text-red-400'}>
                    ({payload?.change != null && payload.change >= 0 ? '+' : ''}{payload?.change})
                  </span>
                </span>,
                'Rating',
              ];
            }}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.name ?? ''}
          />
          {RANK_THRESHOLDS.filter(
            (t) => t.rating >= minRating && t.rating <= maxRating
          ).map((t) => (
            <ReferenceLine
              key={t.rating}
              y={t.rating}
              stroke={t.color}
              strokeDasharray="4 4"
              strokeOpacity={0.4}
            />
          ))}
          <Line
            type="monotone"
            dataKey="rating"
            stroke="#8b5cf6"
            strokeWidth={2}
            dot={{ fill: '#8b5cf6', r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
