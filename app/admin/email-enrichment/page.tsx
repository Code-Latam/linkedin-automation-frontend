// app/admin/email-enrichment/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/admin-api';
import { useAdminRefresh } from '@/hooks/useAdminRefresh';
import { MailCheck, Users, Play, RefreshCw, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface EnrichmentStatus {
  running: boolean;
  runningSince: string | null;
  inProgress: {
    runId: string;
    trigger: string;
    startedAt: string;
    clientsTotal: number;
    clientsDone: number;
    personsProcessed: number;
    emailsAdded: number;
  } | null;
  lastRun: {
    runId: string;
    trigger: string;
    status: string;
    startedAt: string;
    finishedAt: string;
    emailsAdded: number;
    personsProcessed: number;
    clientsDone: number;
  } | null;
}

interface EnrichmentOverview {
  summary: { days: number; totalAdded: number; totalProcessed: number; totalRuns: number };
  byDay: Array<{ date: string; emailsAdded: number; personsProcessed: number }>;
  byClient: Array<{ clientId: string; clientName: string; emailsAdded: number; personsProcessed: number }>;
  recentRuns: Array<{
    runId: string;
    trigger: string;
    status: string;
    startedAt: string;
    finishedAt: string;
    emailsAdded: number;
    personsProcessed: number;
    clientsDone: number;
  }>;
}

export default function EmailEnrichmentPage() {
  const [status, setStatus] = useState<EnrichmentStatus | null>(null);
  const [data, setData] = useState<EnrichmentOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [days, setDays] = useState(30);
  const [runBusy, setRunBusy] = useState(false);
  const [runMessage, setRunMessage] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await adminApi.getEmailEnrichmentStatus();
      setStatus(res.data.data);
    } catch {
      // status poll is best-effort; ignore errors
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getEmailEnrichmentOverview({ days });
      setData(res.data.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load email enrichment data');
    } finally {
      setLoading(false);
    }
  };

  useAdminRefresh(fetchData);

  useEffect(() => {
    fetchData();
  }, [days]);

  useEffect(() => {
    fetchStatus();
  }, []);

  // Poll status + refresh data while a run is in progress (so the button re-enables on finish).
  useEffect(() => {
    if (!status?.running) return;
    const id = setInterval(() => {
      fetchStatus();
      fetchData();
    }, 5000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status?.running]);

  const handleRunNow = async () => {
    setRunBusy(true);
    setRunMessage(null);
    try {
      await adminApi.runEmailEnrichment();
      setRunMessage('Run started');
      await fetchStatus();
      await fetchData();
    } catch (err: any) {
      if (err?.response?.status === 409) {
        setRunMessage('A run is already in progress');
        await fetchStatus();
      } else {
        setRunMessage(err.message || 'Failed to start run');
      }
    } finally {
      setRunBusy(false);
    }
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString();
  };

  const todayStr = new Date().toLocaleDateString('en-CA');
  const todayAdded = data?.byDay.find((d) => d.date === todayStr)?.emailsAdded || 0;

  if (!mounted) {
    return <div className="p-6"><div className="h-8 w-48 bg-gray-200 rounded animate-pulse"></div></div>;
  }

  if (loading && !data) {
    return <Skeleton />;
  }

  if (error && !data) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-700 mb-4">{error}</p>
          <button onClick={fetchData} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header + controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Email Enrichment</h1>
          <p className="text-gray-500 mt-1">
            Daily enrichment of connected persons&apos; emails via Unipile
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={days}
            onChange={(e) => setDays(parseInt(e.target.value))}
            className="px-3 py-2 bg-white text-gray-900 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={60}>Last 60 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          <button
            onClick={handleRunNow}
            disabled={runBusy || status?.running}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status?.running || runBusy ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <Play size={16} />
            )}
            {status?.running ? 'Running…' : 'Run now'}
          </button>
        </div>
      </div>

      {runMessage && (
        <div className="mb-4 px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
          {runMessage}
        </div>
      )}

      {/* Live progress banner */}
      {status?.running && status.inProgress && (
        <div className="mb-6 px-5 py-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-center gap-2 text-amber-800 font-semibold">
            <RefreshCw size={16} className="animate-spin" />
            Enrichment run in progress…
          </div>
          <p className="text-sm text-amber-700 mt-1">
            Clients {status.inProgress.clientsDone}/{status.inProgress.clientsTotal} ·{' '}
            {status.inProgress.personsProcessed} persons processed ·{' '}
            <strong>{status.inProgress.emailsAdded}</strong> emails added so far
          </p>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="border border-gray-200 rounded-lg bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <MailCheck size={18} className="text-gray-400" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{data?.summary.totalAdded || 0}</p>
          <p className="text-sm text-gray-500 mt-1">Emails Added ({days} days)</p>
        </div>

        <div className="border border-gray-200 rounded-lg bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <Users size={18} className="text-gray-400" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{data?.summary.totalProcessed || 0}</p>
          <p className="text-sm text-gray-500 mt-1">Persons Processed ({days} days)</p>
        </div>

        <div className="border border-gray-200 rounded-lg bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp size={18} className="text-gray-400" />
          </div>
          <p className="text-3xl font-bold text-green-700">{todayAdded}</p>
          <p className="text-sm text-gray-500 mt-1">Emails Added Today</p>
        </div>

        <div className="border border-gray-200 rounded-lg bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <RefreshCw size={18} className="text-gray-400" />
          </div>
          <p className="text-3xl font-bold text-blue-700">{data?.summary.totalRuns || 0}</p>
          <p className="text-sm text-gray-500 mt-1">Total Runs ({days} days)</p>
        </div>
      </div>

      {/* Chart */}
      <div className="border border-gray-200 rounded-lg bg-white shadow-sm mb-6">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h3 className="font-semibold text-gray-900">Emails Added Per Day</h3>
          <p className="text-sm text-gray-500 mt-0.5">Across all clients</p>
        </div>
        <div className="p-4">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.byDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="emailsAdded" fill="#3b82f6" name="Emails Added" radius={[4, 4, 0, 0]} />
                <Bar dataKey="personsProcessed" fill="#10b981" name="Persons Processed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Per-client table */}
      <div className="border border-gray-200 rounded-lg bg-white shadow-sm mb-6">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h2 className="font-semibold text-gray-900">By Client</h2>
          <p className="text-sm text-gray-500 mt-0.5">Emails added per client ({days} days)</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-gray-700 font-semibold">Client</th>
                <th className="px-4 py-3 text-right text-gray-700 font-semibold">Emails Added</th>
                <th className="px-4 py-3 text-right text-gray-700 font-semibold">Persons Processed</th>
              </tr>
            </thead>
            <tbody>
              {(data?.byClient || []).map((c) => (
                <tr key={c.clientId} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{c.clientName || c.clientId}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{c.emailsAdded}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{c.personsProcessed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(data?.byClient || []).length === 0 && (
          <div className="text-center py-12 text-gray-500">No enrichment runs yet in this period</div>
        )}
      </div>

      {/* Recent runs table */}
      <div className="border border-gray-200 rounded-lg bg-white shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h2 className="font-semibold text-gray-900">Recent Runs</h2>
          <p className="text-sm text-gray-500 mt-0.5">Latest completed/failed runs</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-gray-700 font-semibold">Trigger</th>
                <th className="px-4 py-3 text-left text-gray-700 font-semibold">Status</th>
                <th className="px-4 py-3 text-left text-gray-700 font-semibold">Finished</th>
                <th className="px-4 py-3 text-right text-gray-700 font-semibold">Emails Added</th>
                <th className="px-4 py-3 text-right text-gray-700 font-semibold">Clients</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recentRuns || []).map((r) => (
                <tr key={r.runId} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-800 capitalize">{r.trigger}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                        r.status === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(r.finishedAt)}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{r.emailsAdded}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{r.clientsDone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(data?.recentRuns || []).length === 0 && (
          <div className="text-center py-12 text-gray-500">No runs yet</div>
        )}
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-4 w-64 bg-gray-200 rounded mt-2 animate-pulse"></div>
      </div>
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-gray-200 rounded animate-pulse"></div>
        ))}
      </div>
      <div className="h-96 bg-gray-200 rounded animate-pulse"></div>
    </div>
  );
}
