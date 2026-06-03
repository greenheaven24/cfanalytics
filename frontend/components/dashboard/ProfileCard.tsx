import Image from 'next/image';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { getRatingColor, getRatingBg, formatRank, formatDate } from '@/lib/utils';
import type { ProfileStats } from '@/types';

export function ProfileCard({ profile }: { profile: ProfileStats }) {
  const ratingColor = getRatingColor(profile.rating);
  const ratingBg = getRatingBg(profile.rating);

  return (
    <Card className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
      <div className="relative h-20 w-20 shrink-0 rounded-full overflow-hidden border-2 border-[var(--border)]">
        {profile.avatar ? (
          <Image src={profile.avatar} alt={profile.handle} fill className="object-cover" />
        ) : (
          <div className={`h-full w-full ${ratingBg} flex items-center justify-center text-2xl font-bold text-white`}>
            {profile.handle[0].toUpperCase()}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h1 className="text-xl font-bold text-[var(--text)]">{profile.handle}</h1>
          {profile.rank && (
            <Badge variant="ghost">{formatRank(profile.rank)}</Badge>
          )}
        </div>

        <div className="flex flex-wrap gap-4 text-sm text-[var(--text-muted)] mb-3">
          {profile.country && <span>📍 {profile.country}</span>}
          {profile.organization && <span>🏢 {profile.organization}</span>}
          {profile.registrationTime && (
            <span>📅 Since {formatDate(profile.registrationTime)}</span>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--text-muted)] text-xs">Rating</span>
            <span className={`text-lg font-bold ${ratingColor}`}>
              {profile.rating ?? 'Unrated'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--text-muted)] text-xs">Max</span>
            <span className={`text-lg font-bold ${getRatingColor(profile.maxRating)}`}>
              {profile.maxRating ?? '—'}
            </span>
            {profile.maxRank && (
              <span className="text-xs text-[var(--text-muted)]">({formatRank(profile.maxRank)})</span>
            )}
          </div>
        </div>
      </div>

      <div className="text-right shrink-0">
        <p className="text-xs text-[var(--text-muted)]">
          Last updated {formatDate(profile.cachedAt)}
        </p>
      </div>
    </Card>
  );
}
