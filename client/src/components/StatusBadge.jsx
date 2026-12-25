import { ArrowDown, ArrowUp, CheckCircle2, CircleDot, Clock3, Minus } from 'lucide-react';

const STATUS_STYLES = {
  Open: {
    container:
      'bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/25',
    dot: 'bg-sky-500',
    Icon: CircleDot,
  },
  'In Progress': {
    container:
      'bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/25',
    dot: 'bg-amber-500',
    Icon: Clock3,
  },
  Resolved: {
    container:
      'bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/25',
    dot: 'bg-emerald-500',
    Icon: CheckCircle2,
  },
};

const PRIORITY_STYLES = {
  High: {
    container:
      'bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/25',
    Icon: ArrowUp,
  },
  Medium: {
    container:
      'bg-slate-100 text-slate-700 ring-slate-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700',
    Icon: Minus,
  },
  Low: {
    container:
      'bg-indigo-50 text-indigo-700 ring-indigo-200/80 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/25',
    Icon: ArrowDown,
  },
};

export function StatusBadge({ status, size = 'sm' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Open;
  const Icon = style.Icon;
  const sizeClass = size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset ${sizeClass} ${style.container}`}
    >
      <Icon className={size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'} />
      <span>{status}</span>
    </span>
  );
}

export function PriorityBadge({ priority, size = 'sm' }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  const Icon = style.Icon;
  const sizeClass = size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ring-1 ring-inset ${sizeClass} ${style.container}`}
    >
      <Icon className={size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'} />
      <span>{priority}</span>
    </span>
  );
}

export default StatusBadge;
