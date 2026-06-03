export function getRatingColor(rating: number | null): string {
  if (!rating) return 'text-gray-400';
  if (rating < 1200) return 'text-gray-500';
  if (rating < 1400) return 'text-green-500';
  if (rating < 1600) return 'text-cyan-500';
  if (rating < 1900) return 'text-blue-500';
  if (rating < 2100) return 'text-violet-500';
  if (rating < 2300) return 'text-orange-400';
  if (rating < 2400) return 'text-orange-500';
  if (rating < 2600) return 'text-red-500';
  if (rating < 3000) return 'text-red-600';
  return 'text-red-700';
}

export function getRatingBg(rating: number | null): string {
  if (!rating) return 'bg-gray-700';
  if (rating < 1200) return 'bg-gray-600';
  if (rating < 1400) return 'bg-green-600';
  if (rating < 1600) return 'bg-cyan-600';
  if (rating < 1900) return 'bg-blue-600';
  if (rating < 2100) return 'bg-violet-600';
  if (rating < 2300) return 'bg-orange-500';
  if (rating < 2400) return 'bg-orange-600';
  if (rating < 2600) return 'bg-red-500';
  return 'bg-red-700';
}

export function formatRank(rank: string | null): string {
  if (!rank) return 'Unrated';
  return rank.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatNumber(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return n.toString();
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
