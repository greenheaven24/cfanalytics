import Link from 'next/link';
import { api } from '@/lib/api';
import { ProfileCard } from '@/components/dashboard/ProfileCard';
import { StatsGrid } from '@/components/dashboard/StatsGrid';
import { WeaknessReport } from '@/components/dashboard/WeaknessReport';
import { RatingDistributionChart } from '@/components/charts/RatingDistributionChart';
import { RatingHistoryChart } from '@/components/charts/RatingHistoryChart';
import { TopicRadarChart } from '@/components/charts/TopicRadarChart';
import { ContestChart } from '@/components/charts/ContestChart';
import { ActivityHeatmapWrapper } from '@/components/charts/ActivityHeatmapWrapper';
import { AICoachPanel } from '@/components/coach/AICoachPanel';
import { ProblemRecommendations } from '@/components/coach/ProblemRecommendations';
import type { CoachingReport } from '@/types';

interface Props {
  params: Promise<{ handle: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { handle } = await params;
  return { title: `${handle} — CF Analytics` };
}

export default async function DashboardPage({ params }: Props) {
  const { handle } = await params;

  // Profile must complete first — it creates the DB record and syncs all submissions.
  // Analysis endpoints depend on that record existing.
  const profile = await api.profile.get(handle);

  const [ratingDist, topics, contests, weaknesses] = await Promise.all([
    api.analysis.rating(handle),
    api.analysis.topics(handle),
    api.analysis.contests(handle),
    api.analysis.weaknesses(handle),
  ]);

  let latestReport: CoachingReport | null = null;
  try {
    latestReport = await api.coach.getLatest(handle);
  } catch { /* no prior report */ }

  return (
    <div className="min-h-screen">
      {/* Topbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 h-12 flex items-center gap-4">
          <Link href="/" className="text-sm font-bold text-violet-400 hover:text-violet-300 transition-colors">
            ⚡ CF Analytics
          </Link>
          <span className="text-[var(--border)]">/</span>
          <span className="text-sm text-[var(--text)]">{handle}</span>
          <div className="ml-auto">
            <Link
              href={`/dashboard/${handle}?refresh=1`}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            >
              ↻ Refresh
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-5">
        {/* Profile */}
        <ProfileCard profile={profile} />

        {/* Stats */}
        <StatsGrid profile={profile} />

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <RatingDistributionChart data={ratingDist} />
          <TopicRadarChart data={topics} />
        </div>

        {/* Activity Heatmap — client component for interactivity */}
        <ActivityHeatmapWrapper handle={handle} />

        {/* Charts row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {contests.trend.length > 0 && <RatingHistoryChart data={contests} />}
          {contests.trend.length > 0 && <ContestChart data={contests} />}
        </div>

        {/* Topic table */}
        {topics.length > 0 && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="p-5 border-b border-[var(--border)]">
              <h3 className="text-base font-semibold text-[var(--text)]">Topic Breakdown</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs text-[var(--text-muted)]">
                    <th className="text-left px-5 py-3">Topic</th>
                    <th className="text-right px-5 py-3">Solved</th>
                    <th className="text-right px-5 py-3">Attempted</th>
                    <th className="text-right px-5 py-3">Success</th>
                    <th className="text-right px-5 py-3">Avg Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {topics.slice(0, 20).map((t, i) => (
                    <tr
                      key={t.tag}
                      className={`border-b border-[var(--border)] hover:bg-[var(--surface-2)] transition-colors ${i % 2 === 0 ? '' : 'bg-[var(--surface-2)]/30'}`}
                    >
                      <td className="px-5 py-2.5 font-medium text-[var(--text)]">{t.tag}</td>
                      <td className="px-5 py-2.5 text-right text-green-400">{t.solved}</td>
                      <td className="px-5 py-2.5 text-right text-[var(--text-muted)]">{t.attempted}</td>
                      <td className="px-5 py-2.5 text-right">
                        <span className={t.successRate >= 0.6 ? 'text-green-400' : t.successRate >= 0.4 ? 'text-yellow-400' : 'text-red-400'}>
                          {(t.successRate * 100).toFixed(0)}%
                        </span>
                      </td>
                      <td className="px-5 py-2.5 text-right text-[var(--text-muted)]">
                        {t.avgRating ? Math.round(t.avgRating) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Weaknesses */}
        <WeaknessReport weaknesses={weaknesses} />

        {/* AI Coach */}
        <AICoachPanel
          handle={handle}
          currentRating={profile.rating}
          initialReport={latestReport}
        />

        {/* Problem Recommendations */}
        <ProblemRecommendations
          handle={handle}
          currentRating={profile.rating}
        />
      </main>
    </div>
  );
}
