import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, FolderOpen, Plus, RefreshCw } from 'lucide-react';
import StatsCards from '../components/StatsCards';
import FilterBar from '../components/FilterBar';
import IssueCard from '../components/IssueCard';
import IssueModal from '../components/IssueModal';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../components/Toast';
import { issueApi, parseApiError } from '../services/api';

function IssueCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
      <div className="flex items-center gap-2">
        <div className="h-4 w-14 rounded bg-slate-200 dark:bg-zinc-800" />
        <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-zinc-800" />
        <div className="h-5 w-14 rounded-full bg-slate-200 dark:bg-zinc-800" />
      </div>
      <div className="mt-4 h-5 w-4/5 rounded bg-slate-200 dark:bg-zinc-800" />
      <div className="mt-2.5 h-4 w-full rounded bg-slate-100 dark:bg-zinc-800/70" />
      <div className="mt-1.5 h-4 w-2/3 rounded bg-slate-100 dark:bg-zinc-800/70" />
      <div className="mt-4 flex gap-1.5">
        <div className="h-5 w-12 rounded-md bg-slate-100 dark:bg-zinc-800/70" />
        <div className="h-5 w-14 rounded-md bg-slate-100 dark:bg-zinc-800/70" />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-zinc-800/80">
        <div className="h-6 w-28 rounded-full bg-slate-100 dark:bg-zinc-800/70" />
        <div className="h-7 w-24 rounded-lg bg-slate-200 dark:bg-zinc-800" />
      </div>
    </div>
  );
}

export default function Dashboard({ createModalSignal = 0, onConsumeCreateSignal }) {
  const { showToast } = useToast();

  // Filter & sort state
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortOption, setSortOption] = useState('newest');

  // Data state
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingIssues, setLoadingIssues] = useState(true);
  const [error, setError] = useState('');

  // Mutation states
  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingIssue, setEditingIssue] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input to avoid firing an API call on every keystroke
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Open create modal when triggered from the top Navbar button
  useEffect(() => {
    if (createModalSignal > 0) {
      setModalMode('create');
      setEditingIssue(null);
      setServerErrors({});
      setModalOpen(true);
      onConsumeCreateSignal?.();
    }
  }, [createModalSignal, onConsumeCreateSignal]);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const data = await issueApi.getStats();
      setStats(data);
    } catch (err) {
      // Keep dashboard usable even if stats call fails transiently
      console.error('Failed to load stats:', err);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchIssues = useCallback(async () => {
    setLoadingIssues(true);
    setError('');
    try {
      const response = await issueApi.list({
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
        sort: sortOption,
      });
      setIssues(response.data || []);
    } catch (err) {
      const parsed = parseApiError(err);
      setError(parsed.message);
    } finally {
      setLoadingIssues(false);
    }
  }, [debouncedSearch, statusFilter, priorityFilter, sortOption]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const hasActiveFilters = Boolean(
    searchInput.trim() || statusFilter || priorityFilter || sortOption !== 'newest'
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setSortOption('newest');
  };

  const handleQuickFilter = (filterType, value) => {
    if (filterType === 'reset') {
      setStatusFilter('');
      setPriorityFilter('');
      return;
    }
    if (filterType === 'status') {
      setStatusFilter((prev) => (prev === value ? '' : value));
      setPriorityFilter('');
      return;
    }
    if (filterType === 'priority') {
      setPriorityFilter((prev) => (prev === value ? '' : value));
      setStatusFilter('');
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setEditingIssue(null);
    setServerErrors({});
    setModalOpen(true);
  };

  const openEditModal = (issue) => {
    setModalMode('edit');
    setEditingIssue(issue);
    setServerErrors({});
    setModalOpen(true);
  };

  const handleModalSubmit = async (payload) => {
    setIsSubmitting(true);
    setServerErrors({});
    try {
      if (modalMode === 'edit' && editingIssue) {
        const targetId = editingIssue._id || editingIssue.id;
        await issueApi.update(targetId, payload);
        showToast('Issue updated successfully.');
      } else {
        await issueApi.create(payload);
        showToast('Issue created successfully.');
      }
      setModalOpen(false);
      await Promise.all([fetchIssues(), fetchStats()]);
    } catch (err) {
      const parsed = parseApiError(err);
      setServerErrors(parsed.fieldErrors);
      showToast(parsed.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (issue, nextStatus) => {
    if (issue.status === nextStatus) return;
    const targetId = issue._id || issue.id;
    setUpdatingStatusId(targetId);

    try {
      const updated = await issueApi.update(targetId, { status: nextStatus });
      setIssues((prev) =>
        prev
          .map((item) => ((item._id || item.id) === targetId ? updated : item))
          .filter((item) => !statusFilter || item.status === statusFilter)
      );
      showToast(`Status updated to "${nextStatus}".`);
      fetchStats();
    } catch (err) {
      const parsed = parseApiError(err);
      showToast(parsed.message, 'error');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget._id || deleteTarget.id;
    setIsDeleting(true);

    try {
      await issueApi.remove(targetId);
      setIssues((prev) => prev.filter((item) => (item._id || item.id) !== targetId));
      setDeleteTarget(null);
      showToast('Issue deleted.');
      fetchStats();
    } catch (err) {
      const parsed = parseApiError(err);
      showToast(parsed.message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Team Issues
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Track bugs, engineering tasks, and sprint priorities in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            fetchStats();
            fetchIssues();
          }}
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingIssues ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary Stats */}
      <StatsCards
        stats={stats}
        loading={loadingStats}
        activeFilters={{ status: statusFilter, priority: priorityFilter }}
        onQuickFilter={handleQuickFilter}
      />

      {/* Search & Filter Toolbar */}
      <FilterBar
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        priority={priorityFilter}
        onPriorityChange={setPriorityFilter}
        sort={sortOption}
        onSortChange={setSortOption}
        onReset={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
        resultCount={issues.length}
      />

      {/* Error State */}
      {error && !loadingIssues && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center dark:border-rose-500/25 dark:bg-rose-500/5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <AlertCircle className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-zinc-100">
            Could not load issues
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-zinc-400">{error}</p>
          <button
            type="button"
            onClick={fetchIssues}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {loadingIssues && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <IssueCardSkeleton key={idx} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loadingIssues && !error && issues.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500">
            <FolderOpen className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-zinc-100">
            {hasActiveFilters ? 'No issues match your filter' : 'No issues yet'}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-zinc-400">
            {hasActiveFilters
              ? 'Try clearing your search term or relaxing the status and priority filters.'
              : 'Create your first issue to start tracking work for your team.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                Reset filters
              </button>
            )}
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" />
              New Issue
            </button>
          </div>
        </div>
      )}

      {/* Issues Grid */}
      {!loadingIssues && !error && issues.length > 0 && (
        <section
          aria-label="Issues list"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {issues.map((issue) => {
            const issueId = issue._id || issue.id;
            return (
              <IssueCard
                key={issueId}
                issue={issue}
                isUpdatingStatus={updatingStatusId === issueId}
                onStatusChange={handleQuickStatusChange}
                onEdit={openEditModal}
                onDelete={setDeleteTarget}
              />
            );
          })}
        </section>
      )}

      {/* Create / Edit Modal */}
      <IssueModal
        isOpen={modalOpen}
        mode={modalMode}
        initialIssue={editingIssue}
        isSubmitting={isSubmitting}
        serverErrors={serverErrors}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete this issue?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be permanently removed. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Issue"
        isLoading={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </main>
  );
}
