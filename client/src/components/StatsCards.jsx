import { AlertTriangle, CheckCircle2, CircleDot, Clock3, Layers } from 'lucide-react';

const CARDS = [
  {
    key: 'total',
    label: 'Total Issues',
    Icon: Layers,
    accent: 'text-slate-700 bg-slate-100 dark:text-zinc-200 dark:bg-zinc-800',
    filterType: 'reset',
  },
  {
    key: 'open',
    label: 'Open',
    Icon: CircleDot,
    accent: 'text-sky-600 bg-sky-50 dark:text-sky-400 dark:bg-sky-500/10',
    filterType: 'status',
    filterValue: 'Open',
  },
  {
    key: 'inProgress',
    label: 'In Progress',
    Icon: Clock3,
    accent: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/10',
    filterType: 'status',
    filterValue: 'In Progress',
  },
  {
    key: 'resolved',
    label: 'Resolved',
    Icon: CheckCircle2,
    accent: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10',
    filterType: 'status',
    filterValue: 'Resolved',
  },
  {
    key: 'highPriority',
    label: 'High Priority',
    Icon: AlertTriangle,
    accent: 'text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-500/10',
    filterType: 'priority',
    filterValue: 'High',
  },
];

export default function StatsCards({ stats, loading, activeFilters, onQuickFilter }) {
  return (
    <section aria-label="Issue statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {CARDS.map(({ key, label, Icon, accent, filterType, filterValue }) => {
        const isActive =
          (filterType === 'status' && activeFilters.status === filterValue) ||
          (filterType === 'priority' && activeFilters.priority === filterValue);

        const subtext =
          key === 'highPriority' && !loading && stats
            ? `${stats.highPriorityUnresolved ?? 0} unresolved`
            : null;

        return (
          <button
            key={key}
            type="button"
            onClick={() => onQuickFilter(filterType, filterValue)}
            className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
              isActive
                ? 'border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500/40 dark:border-indigo-400 dark:bg-indigo-500/10'
                : 'border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                {label}
              </span>
              <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${accent}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              {loading ? (
                <div className="h-8 w-12 animate-pulse rounded-md bg-slate-200 dark:bg-zinc-800" />
              ) : (
                <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                  {stats?.[key] ?? 0}
                </span>
              )}
              {subtext && (
                <span className="text-[11px] text-slate-400 dark:text-zinc-500">{subtext}</span>
              )}
            </div>
          </button>
        );
      })}
    </section>
  );
}
