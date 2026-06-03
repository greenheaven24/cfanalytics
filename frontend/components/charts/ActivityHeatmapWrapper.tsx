'use client';
import { useState, useEffect } from 'react';
import { ActivityHeatmap } from './ActivityHeatmap';
import { api } from '@/lib/api';
import { SkeletonCard } from '@/components/ui/Skeleton';
import type { ActivityDay, ActivityPeriod } from '@/types';

interface Props {
  handle: string;
}

export function ActivityHeatmapWrapper({ handle }: Props) {
  const [period, setPeriod] = useState<ActivityPeriod>('30d');
  const [data, setData] = useState<ActivityDay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.analysis
      .activity(handle, period)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [handle, period]);

  if (loading) return <SkeletonCard className="h-48" />;

  return <ActivityHeatmap data={data} period={period} onPeriodChange={setPeriod} />;
}
