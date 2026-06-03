import { Badge } from '@/components/ui/Badge';
import { getRatingBg } from '@/lib/utils';
import type { ProblemRecommendation } from '@/types';

interface Props {
  problem: ProblemRecommendation;
}

export function ProblemCard({ problem }: Props) {
  const ratingBg = getRatingBg(problem.rating);

  return (
    <a
      href={problem.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 hover:border-violet-500/50 transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-[var(--text)] line-clamp-2 flex-1">
          {problem.problemName}
        </p>
        <span className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-bold text-white ${ratingBg}`}>
          {problem.rating}
        </span>
      </div>

      <div className="flex flex-wrap gap-1">
        {problem.tags.slice(0, 4).map((tag) => (
          <Badge key={tag} variant="ghost" className="text-[10px]">
            {tag}
          </Badge>
        ))}
        {problem.tags.length > 4 && (
          <Badge variant="ghost" className="text-[10px]">
            +{problem.tags.length - 4}
          </Badge>
        )}
      </div>

      <p className="text-xs text-[var(--text-muted)] line-clamp-2">{problem.reason}</p>
    </a>
  );
}
