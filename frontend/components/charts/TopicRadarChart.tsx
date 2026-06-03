'use client';
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import type { TagAnalysis } from '@/types';

interface Props {
  data: TagAnalysis[];
}

export function TopicRadarChart({ data }: Props) {
  const top8 = data.slice(0, 8).map((t) => ({
    tag: t.tag.length > 14 ? t.tag.slice(0, 13) + '…' : t.tag,
    solved: t.solved,
    successRate: Math.round(t.successRate * 100),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Topic Strength</CardTitle>
        <span className="text-xs text-[var(--text-muted)]">Top 8 tags by problems solved</span>
      </CardHeader>
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart data={top8}>
          <PolarGrid stroke="#2a2a3a" />
          <PolarAngleAxis
            dataKey="tag"
            tick={{ fill: '#8888aa', fontSize: 10 }}
          />
          <PolarRadiusAxis tick={{ fill: '#555' }} tickCount={4} />
          <Tooltip
            contentStyle={{
              background: '#16161d',
              border: '1px solid #2a2a3a',
              borderRadius: 8,
              color: '#e2e2f0',
              fontSize: 12,
            }}
            formatter={(value, name) => [
              name === 'solved' ? `${value as number} solved` : `${value as number}% success`,
              name === 'solved' ? 'Problems' : 'Success Rate',
            ]}
          />
          <Radar
            name="solved"
            dataKey="solved"
            stroke="#8b5cf6"
            fill="#8b5cf6"
            fillOpacity={0.25}
            strokeWidth={2}
          />
          <Radar
            name="successRate"
            dataKey="successRate"
            stroke="#06b6d4"
            fill="#06b6d4"
            fillOpacity={0.15}
            strokeWidth={1.5}
          />
        </RadarChart>
      </ResponsiveContainer>
    </Card>
  );
}
