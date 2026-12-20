// app/admin/haiku/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { adminApi } from '@/lib/admin-api';
import { useAdminRefresh } from '@/hooks/useAdminRefresh';
import { RefreshCw, Search, Loader2, Trash2, Ban, CheckCircle } from 'lucide-react';

interface HaikuSubscriber {
  _id: string;
  email: string;
  fullName: string;
  status: 'active' | 'unsubscribed';
  source: string;
  createdAt: string;
  lastHaikuSentAt: string | null;
  lastHaikuError: string;
}

interface HaikuStats {
  totalSubscribers: number;
  active: number;
  unsubscribed: number;
  haikuSent: number;
  latestHaikuAt: string | null;
}

const PAGE_SIZE = 25;

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function AdminHaikuPage() {
  const [stats, setStats] = useState<HaikuStats | null>(null);
  const [subscribers, setSubscribers] = useState<HaikuSubscriber[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HaikuSubscriber | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, subsRes] = await Promise.all([
        adminApi.getHaikuStats(),
        adminApi.getHaikuSubscribers({
          page,
          limit: PAGE_SIZE,
          search: search.trim() || undefined,
          status: statusFilter || undefined,
        }),
      ]);
      setStats(statsRes.data?.data || null);
      setSubscribers(subsRes.data?.subscribers || []);
      setTotal(subsRes.data?.total || 0);
      setPages(subsRes.data?.pagination?.pages || 1);
    } catch (err: any) {
      setError(err.message || 'Failed to load haiku subscribers');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useAdminRefresh(fetchData);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleStatus = async (sub: HaikuSubscriber) => {
    const next = sub.status === 'active' ? 'unsubscribed' : 'active';
    try {
      await adminApi.updateHaikuSubscriber(sub._id, next);
      await fetchData();
    } catch (err: any) {
      alert('Failed to update subscriber: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteHaikuSubscriber(deleteTarget._id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err: any) {
      alert('Failed to delete subscriber: ' + (err.response?.data?.error || err.message));
    } finally {
      setDeleting(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-4 w-64 bg-gray-200 dark:bg-gray-700 rounded mt-2 animate-pulse"></div>
        </div>
        <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-700 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">🍶 Weekly Sales Haiku</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Subscribers to the weekly sales haiku email
          </p>
        </div>
        <button
          onClick={fetchData}
          className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition flex items-center gap-2"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <StatCard label="Total subscribers" value={stats.totalSubscribers} />
          <StatCard label="Active" value={stats.active} accent="text-green-600 dark:text-green-400" />
          <StatCard label="Unsubscribed" value={stats.unsubscribed} accent="text-red-600 dark:text-red-400" />
          <StatCard label="Haiku sent" value={stats.haikuSent} />
          <StatCard
            label="Last haiku"
            value={stats.latestHaikuAt ? formatDate(stats.latestHaikuAt) : 'Never'}
            small
          />
        </div>
      )}

      {/* Search + filter */}
      <div className="mb-4 flex flex-wrap gap-3 items-center">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search email or name…"
            className="pl-9 pr-3 py-2 w-64 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
        <span className="text-sm text-gray-500 dark:text-gray-400">{total} subscriber{total === 1 ? '' : 's'}</span>
      </div>

      {/* Table */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-gray-700 dark:text-gray-300 font-semibold">Email</th>
                <th className="px-4 py-3 text-left text-gray-700 dark:text-gray-300 font-semibold">Name</th>
                <th className="px-4 py-3 text-left text-gray-700 dark:text-gray-300 font-semibold">Status</th>
                <th className="px-4 py-3 text-left text-gray-700 dark:text-gray-300 font-semibold">Subscribed</th>
                <th className="px-4 py-3 text-left text-gray-700 dark:text-gray-300 font-semibold">Last haiku</th>
                <th className="px-4 py-3 text-center text-gray-700 dark:text-gray-300 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    {loading ? 'Loading…' : 'No subscribers match.'}
                  </td>
                </tr>
              ) : (
                subscribers.map((sub) => (
                  <tr
                    key={sub._id}
                    className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-200">{sub.email}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{sub.fullName || '-'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          sub.status === 'active'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}
                      >
                        {sub.status}
                      </span>
                      {sub.lastHaikuError && (
                        <p className="text-xs text-red-500 mt-1" title={sub.lastHaikuError}>
                          send error
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(sub.createdAt)}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(sub.lastHaikuSentAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => toggleStatus(sub)}
                          className="p-1.5 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-600 rounded transition"
                          title={sub.status === 'active' ? 'Unsubscribe' : 'Reactivate'}
                        >
                          {sub.status === 'active' ? <Ban size={16} /> : <CheckCircle size={16} />}
                        </button>
                        <button
                          onClick={() => setDeleteTarget(sub)}
                          className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            ← Prev
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Page {page} of {pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page >= pages}
            className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            Next →
          </button>
        </div>
      )}

      {/* Delete confirm modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Delete subscriber?</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              This will permanently remove <strong>{deleteTarget.email}</strong> from the haiku
              subscriber list. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center justify-center gap-2"
              >
                {deleting ? <Loader2 size={16} className="animate-spin" /> : null}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
  small,
}: {
  label: string;
  value: number | string;
  accent?: string;
  small?: boolean;
}) {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</p>
      <p className={`mt-1 font-bold ${small ? 'text-base' : 'text-2xl'} ${accent || 'text-gray-900 dark:text-white'}`}>
        {value}
      </p>
    </div>
  );
}