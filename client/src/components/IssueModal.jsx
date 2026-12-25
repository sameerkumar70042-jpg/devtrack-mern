import { useEffect, useState } from 'react';
import { Loader2, Plus, X } from 'lucide-react';
import { ISSUE_PRIORITIES, ISSUE_STATUSES } from '../utils/formatters';

const INITIAL_FORM = {
  title: '',
  description: '',
  status: 'Open',
  priority: 'Medium',
  assignee: '',
  tags: [],
};

export default function IssueModal({
  isOpen,
  mode = 'create',
  initialIssue = null,
  isSubmitting = false,
  serverErrors = {},
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [tagInput, setTagInput] = useState('');
  const [clientErrors, setClientErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'edit' && initialIssue) {
      setForm({
        title: initialIssue.title || '',
        description: initialIssue.description || '',
        status: initialIssue.status || 'Open',
        priority: initialIssue.priority || 'Medium',
        assignee: initialIssue.assignee || '',
        tags: Array.isArray(initialIssue.tags) ? [...initialIssue.tags] : [],
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setTagInput('');
    setClientErrors({});
  }, [isOpen, mode, initialIssue]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const mergedErrors = { ...serverErrors, ...clientErrors };

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (clientErrors[field]) {
      setClientErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const addTag = (rawValue) => {
    const candidates = rawValue
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    if (candidates.length === 0) return;

    setForm((prev) => {
      const nextTags = [...prev.tags];
      const existingLower = new Set(nextTags.map((t) => t.toLowerCase()));

      for (const candidate of candidates) {
        if (nextTags.length >= 10) break;
        if (candidate.length > 30) {
          setClientErrors((err) => ({ ...err, tags: 'Each tag cannot exceed 30 characters' }));
          continue;
        }
        if (!existingLower.has(candidate.toLowerCase())) {
          existingLower.add(candidate.toLowerCase());
          nextTags.push(candidate);
        }
      }

      return { ...prev, tags: nextTags };
    });
    setTagInput('');
  };

  const removeTag = (tagToRemove) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleTagKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag(tagInput);
    } else if (event.key === 'Backspace' && !tagInput && form.tags.length > 0) {
      removeTag(form.tags[form.tags.length - 1]);
    }
  };

  const validate = () => {
    const errors = {};
    const title = form.title.trim();
    const description = form.description.trim();
    const assignee = form.assignee.trim();

    if (title.length < 3) {
      errors.title = 'Title must be at least 3 characters';
    } else if (title.length > 120) {
      errors.title = 'Title cannot exceed 120 characters';
    }

    if (description.length < 10) {
      errors.description = 'Description must be at least 10 characters';
    } else if (description.length > 2000) {
      errors.description = 'Description cannot exceed 2000 characters';
    }

    if (assignee.length < 2) {
      errors.assignee = 'Assignee name must be at least 2 characters';
    } else if (assignee.length > 60) {
      errors.assignee = 'Assignee name cannot exceed 60 characters';
    }

    return errors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Commit any typed tag the user didn't press Enter on yet
    let finalTags = [...form.tags];
    if (tagInput.trim()) {
      const pending = tagInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const existing = new Set(finalTags.map((t) => t.toLowerCase()));
      for (const item of pending) {
        if (finalTags.length >= 10) break;
        if (item.length <= 30 && !existing.has(item.toLowerCase())) {
          existing.add(item.toLowerCase());
          finalTags.push(item);
        }
      }
      setTagInput('');
    }

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setClientErrors(errors);
      return;
    }

    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      assignee: form.assignee.trim(),
      tags: finalTags,
    });
  };

  const inputBase =
    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:ring-2 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500';
  const normalBorder =
    'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-zinc-800 dark:focus:border-indigo-400';
  const errorBorder =
    'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/70';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs dark:bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="issue-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-zinc-800">
          <div>
            <h2
              id="issue-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-zinc-50"
            >
              {mode === 'edit' ? 'Edit Issue' : 'Create New Issue'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
              {mode === 'edit'
                ? 'Update issue details and save your changes.'
                : 'Log a bug, task, or enhancement for your team.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5" noValidate>
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label
                htmlFor="issue-title"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="issue-title"
                type="text"
                autoFocus
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="e.g., Fix JWT refresh race condition"
                className={`${inputBase} ${mergedErrors.title ? errorBorder : normalBorder}`}
              />
              {mergedErrors.title && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{mergedErrors.title}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="issue-description"
                  className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Description <span className="text-rose-500">*</span>
                </label>
                <span className="font-mono text-[11px] text-slate-400 dark:text-zinc-500">
                  {form.description.length}/2000
                </span>
              </div>
              <textarea
                id="issue-description"
                rows={4}
                value={form.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Describe the issue, steps to reproduce, or acceptance criteria..."
                className={`${inputBase} resize-y ${mergedErrors.description ? errorBorder : normalBorder}`}
              />
              {mergedErrors.description && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {mergedErrors.description}
                </p>
              )}
            </div>

            {/* Status / Priority / Assignee */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="issue-status"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Status
                </label>
                <select
                  id="issue-status"
                  value={form.status}
                  onChange={(e) => setField('status', e.target.value)}
                  className={`${inputBase} ${normalBorder}`}
                >
                  {ISSUE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="issue-priority"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Priority
                </label>
                <select
                  id="issue-priority"
                  value={form.priority}
                  onChange={(e) => setField('priority', e.target.value)}
                  className={`${inputBase} ${normalBorder}`}
                >
                  {ISSUE_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="issue-assignee"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                Assignee Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="issue-assignee"
                type="text"
                value={form.assignee}
                onChange={(e) => setField('assignee', e.target.value)}
                placeholder="e.g., Priya Nair"
                className={`${inputBase} ${mergedErrors.assignee ? errorBorder : normalBorder}`}
              />
              {mergedErrors.assignee && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {mergedErrors.assignee}
                </p>
              )}
            </div>

            {/* Tags input */}
            <div>
              <label
                htmlFor="issue-tags"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                Tags <span className="font-normal text-slate-400">(optional, up to 10)</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="issue-tags"
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="Type a tag and press Enter (e.g., bug, api)"
                  className={`${inputBase} ${mergedErrors.tags ? errorBorder : normalBorder}`}
                />
                <button
                  type="button"
                  onClick={() => addTag(tagInput)}
                  disabled={!tagInput.trim() || form.tags.length >= 10}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
              {form.tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {form.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 font-mono text-xs text-indigo-700 ring-1 ring-indigo-200/80 ring-inset dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="rounded hover:text-indigo-900 dark:hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {mergedErrors.tags && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{mergedErrors.tags}</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === 'edit' ? 'Save Changes' : 'Create Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
