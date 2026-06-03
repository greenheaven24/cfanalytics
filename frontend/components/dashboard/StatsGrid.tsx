import { Card } from '@/components/ui/Card';
import { formatNumber } from '@/lib/utils';
import type { ProfileStats } from '@/types';

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: string;
}

function StatCard({ label, value, sub, icon }: StatCardProps) {
  return (
    <Card className="flex items-start gap-3">
      <div className="text-2xl">{icon}</div>
      <div>
        <p className="text-xs text-[var(--text-muted)] mb-1">{label}</p>
        <p className="text-xl font-bold text-[var(--text)]">{value}</p>
        {sub && <p className="text-xs text-[var(--text-muted)] mt-0.5">{sub}</p>}
      </div>
    </Card>
  );
}

export function StatsGrid({ profile }: { profile: ProfileStats }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      <StatCard
        icon="🏆"
        label="Current Rating"
        value={profile.rating ?? 'Unrated'}
        sub={profile.rank ?? undefined}
      />
      <StatCard
        icon="⭐"
        label="Max Rating"
        value={profile.maxRating ?? '—'}
        sub={profile.maxRank ?? undefined}
      />
      <StatCard
        icon="✅"
        label="Problems Solved"
        value={formatNumber(profile.totalSolved)}
      />
      <StatCard
        icon="📤"
        label="Total Submissions"
        value={formatNumber(profile.totalSubmissions)}
      />
      <StatCard
        icon="🎯"
        label="Acceptance Rate"
        value={`${(profile.acceptanceRate * 100).toFixed(1)}%`}
      />
      <StatCard
        icon="🏅"
        label="Contests"
        value={profile.contestCount}
      />
    </div>
  );
}
