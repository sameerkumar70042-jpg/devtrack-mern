import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Loader2,
  Pencil,
  Tag,
  Trash2,
  User,
} from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import IssueModal from '../components/IssueModal';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../components/Toast';
import { issueApi, parseApiError } from '../services/api';
import {
  formatFullDate,
  formatRelativeTime,
  getInitials,
  getShortId,
  ISSUE_STATUSES,
} from '../utils/formatters';

export default function IssueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadIssue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await issueApi.getById(id);
      setIssue(data);
    } catch (err) {
      const parsed = parseApiError(err);
      setError(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  const handleStatusChange = async (nextStatus) => {
    if (!issue || issue.status === nextStatus) return;
    setUpdatingStatus(true);
    try {
      const updated = await issueApi.update(issue._id || issue.id, { status: nextStatus });
      setIssue(updated);
      showToast(`Status updated to "${nextStatus}".`);
    } catch (err) {
      const parsed = parseApiError(err);
      showToast(parsed.message, 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleEditSubmit = async (payload) => {
    setIsSubmitting(true);
    setServerErrors({});
    try {
      const updated = await issueApi.update(issue._id || issue.id, payload);
      setIssue(updated);
      setEditOpen(false);
      showToast('Issue updated successfully.');
    } catch (err) {
      const parsed = parseApiError(err);
      setServerErrors(parsed.fieldErrors);
      showToast(parsed.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await issueApi.remove(issue._id || issue.id);
      showToast('Issue deleted.');
      navigate('/', { replace: true });
    } catch (err) {
      const parsed = parseApiError(err);
      showToast(parsed.message, 'error');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 h-5 w-32 animate-pulse rounded bg-slate-200 dark:bg-zinc-800" />
        <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="h-6 w-2/3 rounded bg-slate-200 dark:bg-zinc-800" />
          <div className="mt-4 flex gap-2">
            <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-zinc-800" />
            <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-zinc-800" />
          </div>
          <div className="mt-8 space-y-2.5">
            <div className="h-4 w-full rounded bg-slate-100 dark:bg-zinc-800/70" />
            <div className="h-4 w-11/12 rounded bg-slate-100 dark:bg-zinc-800/70" />
            <div className="h-4 w-4/5 rounded bg-slate-100 dark:bg-zinc-800/70" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !issue) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-14 text-center dark:border-rose-500/25 dark:bg-rose-500/5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <AlertCircle className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-lg font-semibold text-slate-900 dark:text-zinc-100">
            Issue unavailable
          </h1>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-zinc-400">
            {error || 'The requested issue could not be found.'}
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            Return to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const issueId = issue._id || issue.id;

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Breadcrumb & Action Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Issues
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setServerErrors({});
              setEditOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Issue Body */}
        <article className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
              {getShortId(issueId)}
            </span>
            <StatusBadge status={issue.status} size="md" />
            <PriorityBadge priority={issue.priority} size="md" />
          </div>

          <h1 className="mt-4 text-2xl leading-snug font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-zinc-50">
            {issue.title}
          </h1>

          <div className="mt-6 border-t border-slate-100 pt-6 dark:border-zinc-800/80">
            <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
              Description
            </h2>
            <div className="mt-3 text-[15px] leading-relaxed whitespace-pre-wrap text-slate-700 dark:text-zinc-300">
              {issue.description}
            </div>
          </div>

          {/* Tags */}
          <div className="mt-8 border-t border-slate-100 pt-6 dark:border-zinc-800/80">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
              <Tag className="h-3.5 w-3.5" />
              Tags
            </h2>
            {issue.tags?.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {issue.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-700 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-400 dark:text-zinc-500">No tags assigned.</p>
            )}
          </div>
        </article>

        {/* Right: Metadata Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/70">
            <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
              Details
            </h2>

            {/* Quick Status Update */}
            <div className="mt-4">
              <label
                htmlFor="detail-status-select"
                className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-zinc-400"
              >
                <span>Status</span>
                {updatingStatus && <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />}
              </label>
              <select
                id="detail-status-select"
                value={issue.status}
                disabled={updatingStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              >
                {ISSUE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <dl className="mt-5 space-y-4 border-t border-slate-100 pt-5 text-sm dark:border-zinc-800/80">
              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-500" />
                <div>
                  <dt className="text-xs text-slate-400 dark:text-zinc-500">Assignee</dt>
                  <dd className="mt-1 flex items-center gap-2 font-medium text-slate-800 dark:text-zinc-200">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                      {getInitials(issue.assignee)}
                    </span>
                    <span>{issue.assignee}</span>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-500" />
                <div>
                  <dt className="text-xs text-slate-400 dark:text-zinc-500">Created</dt>
                  <dd className="mt-0.5 text-slate-700 dark:text-zinc-300">
                    {formatFullDate(issue.createdAt)}
                  </dd>
                  <dd className="text-xs text-slate-400 dark:text-zinc-500">
                    {formatRelativeTime(issue.createdAt)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-500" />
                <div>
                  <dt className="text-xs text-slate-400 dark:text-zinc-500">Last Updated</dt>
                  <dd className="mt-0.5 text-slate-700 dark:text-zinc-300">
                    {formatFullDate(issue.updatedAt)}
                  </dd>
                  <dd className="text-xs text-slate-400 dark:text-zinc-500">
                    {formatRelativeTime(issue.updatedAt)}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-5 border-t border-slate-100 pt-4 dark:border-zinc-800/80">
              <p className="text-[11px] text-slate-400 dark:text-zinc-500">Document ID</p>
              <p className="mt-0.5 font-mono text-[11px] break-all text-slate-600 dark:text-zinc-400">
                {issueId}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Edit Modal */}
      <IssueModal
        isOpen={editOpen}
        mode="edit"
        initialIssue={issue}
        isSubmitting={isSubmitting}
        serverErrors={serverErrors}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteOpen}
        title="Delete this issue?"
        description={`"${issue.title}" will be permanently removed. This action cannot be undone.`}
        confirmLabel="Delete Issue"
        isLoading={isDeleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </main>
  );
}
