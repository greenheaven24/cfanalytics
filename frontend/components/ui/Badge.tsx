import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'ghost';

const variants: Record<BadgeVariant, string> = {
  default: 'bg-[var(--surface-2)] text-[var(--text-muted)]',
  success: 'bg-green-900/40 text-green-400 border border-green-800/40',
  warning: 'bg-yellow-900/40 text-yellow-400 border border-yellow-800/40',
  danger: 'bg-red-900/40 text-red-400 border border-red-800/40',
  info: 'bg-blue-900/40 text-blue-400 border border-blue-800/40',
  ghost: 'border border-[var(--border)] text-[var(--text-muted)]',
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
