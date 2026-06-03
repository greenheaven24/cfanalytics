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
import type { ContestSummary } from '@/types';

interface Props {
  data: ContestSummary;
}

export function ContestChart({ data }: Props) {
  const chartData = data.trend.slice(-20).map((c) => ({
    date: new Date(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    change: c.ratingChange,
    name: c.name,
    rank: c.rank,
    newRating: c.newRating,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contest Performance</CardTitle>
      </CardHeader>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Best Rank', value: `#${data.bestRank}`, color: 'text-green-400' },
          { label: 'Avg Rank', value: `#${data.avgRank}`, color: 'text-blue-400' },
          { label: 'Best Gain', value: `+${data.bestRatingGain}`, color: 'text-green-400' },
          { label: 'Worst Loss', value: data.worstRatingLoss.toString(), color: 'text-red-400' },
        ].map((s) => (
          <div key={s.label} className="rounded-lg bg-[var(--surface-2)] p-3 text-center">
            <p className="text-xs text-[var(--text-muted)] mb-1">{s.label}</p>
            <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-[var(--text-muted)] mb-3">Rating change per contest (last 20)</p>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: '#8888aa', fontSize: 10 }}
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
              fontSize: 12,
            }}
            formatter={(value) => {
              const v = value as number;
              return [
                <span key="v" className={v >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {v >= 0 ? '+' : ''}{v}
                </span>,
                'Rating change',
              ];
            }}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.name ?? ''}
          />
          <Bar dataKey="change" radius={[3, 3, 0, 0]} maxBarSize={28}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.change >= 0 ? '#22c55e' : '#ef4444'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
