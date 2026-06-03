'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const RECENT_KEY = 'cf_recent_handles';
const FEATURES = [
  { icon: '📊', title: 'Rating Distribution', desc: 'Visualize problems solved by rating bucket across your full history.' },
  { icon: '🗺️', title: 'Activity Heatmap', desc: 'GitHub-style heatmap of your daily submissions and contest participation.' },
  { icon: '🎯', title: 'Topic Analysis', desc: 'Radar chart of your strength across DP, graphs, math, and 40+ other topics.' },
  { icon: '🏆', title: 'Contest Tracking', desc: 'Rating history, rank trends, best and worst contest breakdowns.' },
  { icon: '⚠️', title: 'Weakness Detection', desc: 'Automatically identify rating ceilings, weak tags, and bad habits.' },
  { icon: '🤖', title: 'AI Coaching', desc: 'Gemini/Groq-powered personalized roadmap, daily plan, and milestones.' },
];

export default function HomePage() {
  const router = useRouter();
  const [handle, setHandle] = useState('');
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]'));
    } catch { /* empty */ }
  }, []);

  function go(h: string) {
    const trimmed = h.trim();
    if (!trimmed) { setError('Enter a Codeforces handle'); return; }
    if (!/^[a-zA-Z0-9._-]{3,24}$/.test(trimmed)) { setError('Invalid handle format'); return; }
    const updated = [trimmed, ...recent.filter((r) => r !== trimmed)].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    router.push(`/dashboard/${trimmed}`);
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 pt-20 pb-12 text-center">
        <div className="mb-6 text-6xl">⚡</div>
        <h1 className="text-4xl sm:text-5xl font-bold text-[var(--text)] mb-4 tracking-tight">
          CF <span className="text-violet-400">Analytics</span>
        </h1>
        <p className="text-lg text-[var(--text-muted)] mb-10 max-w-lg">
          AI-powered Codeforces coaching. Enter your handle to get a full
          analysis of your weaknesses and a personalized rating improvement roadmap.
        </p>

        {/* Search */}
        <div className="flex gap-2 w-full max-w-md">
          <Input
            placeholder="Codeforces handle, e.g. tourist"
            value={handle}
            onChange={(e) => { setHandle(e.target.value); setError(''); }}
            onKeyDown={(e) => e.key === 'Enter' && go(handle)}
            className="flex-1 h-12 text-base"
            error={error}
          />
          <Button size="lg" onClick={() => go(handle)}>
            Analyze
          </Button>
        </div>

        {/* Recent searches */}
        {recent.length > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <span className="text-xs text-[var(--text-muted)] self-center">Recent:</span>
            {recent.map((h) => (
              <button
                key={h}
                onClick={() => go(h)}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs text-[var(--text-muted)] hover:border-violet-500/50 hover:text-[var(--text)] transition-colors"
              >
                {h}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Feature grid */}
      <div className="max-w-5xl mx-auto w-full px-4 pb-20">
        <h2 className="text-center text-sm font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-8">
          What you get
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 hover:border-violet-500/30 transition-colors"
            >
              <div className="text-2xl mb-2">{f.icon}</div>
              <h3 className="text-sm font-semibold text-[var(--text)] mb-1">{f.title}</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <footer className="text-center pb-8 text-xs text-[var(--text-muted)]">
        Uses the Codeforces public API · AI by Gemini &amp; Groq
      </footer>
    </div>
  );
}
