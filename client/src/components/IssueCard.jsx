import { Link } from 'react-router-dom';
import { Calendar, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from './StatusBadge';
import {
  formatRelativeTime,
  getInitials,
  getShortId,
  ISSUE_STATUSES,
} from '../utils/formatters';

export default function IssueCard({
  issue,
  isUpdatingStatus,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  const issueId = issue._id || issue.id;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 transition hover:border-slate-300 hover:shadow-md hover:shadow-slate-200/40 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700 dark:hover:shadow-black/30">
      <div>
        {/* Top metadata row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-medium text-slate-400 dark:text-zinc-500">
              {getShortId(issueId)}
            </span>
            <StatusBadge status={issue.status} />
            <PriorityBadge priority={issue.priority} />
          </div>

          <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={() => onEdit(issue)}
              aria-label={`Edit ${issue.title}`}
              title="Edit issue"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(issue)}
              aria-label={`Delete ${issue.title}`}
              title="Delete issue"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Title & Description */}
        <Link
          to={`/issues/${issueId}`}
          className="mt-3 block focus:outline-none focus-visible:underline"
        >
          <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold text-slate-900 transition group-hover:text-indigo-600 dark:text-zinc-50 dark:group-hover:text-indigo-400">
            {issue.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
          {issue.description}
        </p>

        {/* Tags */}
        {issue.tags?.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {issue.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-zinc-800/90 dark:text-zinc-300"
              >
                #{tag}
              </span>
            ))}
            {issue.tags.length > 4 && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-400 dark:bg-zinc-800/90 dark:text-zinc-500">
                +{issue.tags.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer: Assignee, timestamp, quick status switch */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-zinc-800/80">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            {getInitials(issue.assignee)}
          </span>
          <span className="truncate text-xs font-medium text-slate-700 dark:text-zinc-300">
            {issue.assignee}
          </span>
          <span className="text-slate-300 dark:text-zinc-700">•</span>
          <span
            className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500"
            title={new Date(issue.createdAt).toLocaleString()}
          >
            <Calendar className="h-3 w-3" />
            {formatRelativeTime(issue.createdAt)}
          </span>
        </div>

        <label className="sr-only" htmlFor={`quick-status-${issueId}`}>
          Quick update status for {issue.title}
        </label>
        <select
          id={`quick-status-${issueId}`}
          value={issue.status}
          disabled={isUpdatingStatus}
          onChange={(e) => onStatusChange(issue, e.target.value)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-zinc-600"
        >
          {ISSUE_STATUSES.map((statusOption) => (
            <option key={statusOption} value={statusOption}>
              {statusOption}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}
