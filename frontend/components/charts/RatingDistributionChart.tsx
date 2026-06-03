'use client';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { getRatingBg } from '@/lib/utils';
import type { RatingBucket } from '@/types';

function ratingBarColor(rating: number): string {
  if (rating < 1200) return '#6b7280';
  if (rating < 1400) return '#22c55e';
  if (rating < 1600) return '#06b6d4';
  if (rating < 1900) return '#3b82f6';
  if (rating < 2100) return '#8b5cf6';
  if (rating < 2300) return '#fb923c';
  if (rating < 2600) return '#ef4444';
  return '#b91c1c';
}

interface Props {
  data: RatingBucket[];
}

export function RatingDistributionChart({ data }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Rating Distribution</CardTitle>
        <span className="text-xs text-[var(--text-muted)]">Problems solved by rating</span>
      </CardHeader>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" vertical={false} />
          <XAxis
            dataKey="rating"
            tick={{ fill: '#8888aa', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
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
            }}
            formatter={(value, name) => [
              value as number,
              name === 'solved' ? 'Solved' : 'Attempted',
            ]}
            labelFormatter={(label) => `Rating ${label}`}
          />
          <Bar dataKey="solved" radius={[4, 4, 0, 0]} maxBarSize={32}>
            {data.map((entry) => (
              <Cell key={entry.rating} fill={ratingBarColor(entry.rating)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
