// components/events/linkedin-messages-tab.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { adminApi } from '@/lib/admin-api';
import {
  LinkedInMessaging,
  LinkedInMessagingResponse,
  LinkedInReminder,
  WebinarRegistration,
  LinkedInDelivery,
} from '@/types/webinar';

const PLACEHOLDER_HELP =
  'Available: {firstName} {name} {company} {title} {eventTitle} {startsAt} {joinUrl} {minutesBefore} — max 1900 chars.';
const MAX_CHARS = 1900;

interface Props {
  eventId: string;
}

export default function LinkedInMessagesTab({ eventId }: Props) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [messaging, setMessaging] = useState<LinkedInMessaging | null>(null);
  const [registrations, setRegistrations] = useState<WebinarRegistration[]>([]);
  const [totals, setTotals] = useState<{ registered: number; withLinkedInUrl: number }>({
    registered: 0,
    withLinkedInUrl: 0,
  });

  const [selectionFor, setSelectionFor] = useState<
    | { kind: 'broadcast' }
    | { kind: 'reminder'; key: string }
    | null
  >(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [msgRes, regRes] = await Promise.all([
        adminApi.getWebinarLinkedInMessaging(eventId),
        adminApi.getWebinarRegistrations(eventId),
      ]);
      const data: LinkedInMessagingResponse = msgRes.data;
      setMessaging(data.messaging);
      setTotals(data.totals);
      setRegistrations(regRes.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (eventId) load();
  }, [eventId]);

  const save = async () => {
    if (!messaging) return;
    setSaving(true);
    setError(null);
    setInfo(null);
    try {
      const res = await adminApi.updateWebinarLinkedInMessaging(eventId, messaging);
      setMessaging(res.data.messaging);
      setInfo('Saved');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const sendBroadcast = async () => {
    if (!confirm('Send the broadcast to all non-excluded registrants now?')) return;
    setSaving(true);
    setError(null);
    setInfo(null);
    try {
      await adminApi.sendWebinarLinkedInBroadcast(eventId);
      setInfo('Broadcast requested — the worker will send it within ~60 seconds.');
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to request broadcast');
    } finally {
      setSaving(false);
    }
  };

  const resetBroadcast = async () => {
    if (!confirm('Reset broadcast state? This clears sentAt and per-registrant sent markers.')) return;
    setSaving(true);
    setError(null);
    try {
      await adminApi.resetWebinarLinkedInBroadcast(eventId);
      setInfo('Broadcast reset.');
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to reset');
    } finally {
      setSaving(false);
    }
  };

  const updateBroadcast = (patch: Partial<LinkedInMessaging['broadcast']>) => {
    if (!messaging) return;
    setMessaging({ ...messaging, broadcast: { ...messaging.broadcast, ...patch } });
  };

  const updateReminder = (key: string, patch: Partial<LinkedInReminder>) => {
    if (!messaging) return;
    setMessaging({
      ...messaging,
      reminders: messaging.reminders.map((r) => (r.key === key ? { ...r, ...patch } : r)),
    });
  };

  const addReminder = () => {
    if (!messaging) return;
    const key = prompt('Reminder key (e.g. 1hour, 30min):')?.trim().toLowerCase();
    if (!key) return;
    if (messaging.reminders.some((r) => r.key === key)) return alert('Key already exists');
    const mins = Number(prompt('Minutes before event start:') || 0);
    if (!mins || mins < 1) return alert('Minutes must be >= 1');
    setMessaging({
      ...messaging,
      reminders: [
        ...messaging.reminders,
        {
          key,
          minutesBefore: mins,
          template: '',
          enabled: true,
          excludedRegistrationIds: [],
          stats: { sent: 0, failed: 0, skipped: 0 },
        },
      ],
    });
  };

  const removeReminder = (key: string) => {
    if (!messaging) return;
    if (!confirm(`Remove reminder "${key}"?`)) return;
    setMessaging({
      ...messaging,
      reminders: messaging.reminders.filter((r) => r.key !== key),
    });
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 py-10">
        <Loader2 size={18} className="animate-spin" /> Loading LinkedIn messaging…
      </div>
    );
  }
  if (!messaging) {
    return <p className="text-red-600">{error || 'No config loaded.'}</p>;
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-red-700 dark:text-red-400 text-sm">
          {error}
        </div>
      )}
      {info && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 text-green-700 dark:text-green-400 text-sm">
          {info}
        </div>
      )}

      {/* Dry-run toggle */}
      <label className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 cursor-pointer">
        <input
          type="checkbox"
          className="mt-1"
          checked={messaging.dryRun}
          onChange={(e) => setMessaging({ ...messaging, dryRun: e.target.checked })}
        />
        <span className="text-sm text-amber-800 dark:text-amber-300">
          <strong>Dry-run mode</strong> — worker logs intended sends but does NOT call Unipile.
          Recommended while testing on a live event.
        </span>
      </label>

      {/* ── Broadcast ─────────────────────────────────────────── */}
      <section className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Broadcast message</h2>
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <input
              type="checkbox"
              checked={messaging.broadcast.enabled}
              onChange={(e) => updateBroadcast({ enabled: e.target.checked })}
            />
            Enabled
          </label>
        </div>

        <textarea
          value={messaging.broadcast.template}
          onChange={(e) => updateBroadcast({ template: e.target.value.slice(0, MAX_CHARS) })}
          placeholder="Hey {firstName}, our event {eventTitle} has been posponed utill further notice. However the meeting link will remain the same  {joinUrl}"
          rows={5}
          className="w-full p-3 rounded-lg bg-white text-gray-900 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{PLACEHOLDER_HELP}</span>
          <span>{messaging.broadcast.template.length}/{MAX_CHARS}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="text-gray-700 dark:text-gray-300">
            Recipients:{' '}
            <strong>
              {messaging.broadcast.excludedRegistrationIds.length === 0
                ? `All (${totals.registered})`
                : `${totals.registered - messaging.broadcast.excludedRegistrationIds.length} of ${totals.registered}`}
            </strong>
            <button
              type="button"
              onClick={() => setSelectionFor({ kind: 'broadcast' })}
              className="ml-3 text-blue-600 hover:underline"
            >
              Edit selection
            </button>
          </div>
          <div className="text-right">
            {messaging.broadcast.sentAt ? (
              <span className="text-green-600 dark:text-green-400">
                Sent {new Date(messaging.broadcast.sentAt).toLocaleString()} · sent{' '}
                {messaging.broadcast.stats.sent} · failed {messaging.broadcast.stats.failed} ·
                skipped {messaging.broadcast.stats.skipped}
              </span>
            ) : messaging.broadcast.requestedAt ? (
              <span className="text-amber-600 dark:text-amber-400">
                Queued — worker sends within ~60s
              </span>
            ) : (
              <span className="text-gray-500 dark:text-gray-400">Not sent</span>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={sendBroadcast}
            disabled={saving || !!messaging.broadcast.sentAt || !messaging.broadcast.template.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            Send now
          </button>
          {messaging.broadcast.sentAt && (
            <button
              type="button"
              onClick={resetBroadcast}
              disabled={saving}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              Reset broadcast
            </button>
          )}
        </div>
      </section>

      {/* ── Reminders ─────────────────────────────────────────── */}
      <section className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Reminders</h2>
          <button
            type="button"
            onClick={addReminder}
            className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            + Add reminder
          </button>
        </div>

        {messaging.reminders.length === 0 && (
          <p className="text-gray-500 dark:text-gray-400 text-sm">No reminders yet.</p>
        )}

        {messaging.reminders.map((rem) => (
          <div key={rem.key} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3 flex-wrap">
                <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <input
                    type="checkbox"
                    checked={rem.enabled}
                    onChange={(e) => updateReminder(rem.key, { enabled: e.target.checked })}
                  />
                  Enabled
                </label>
                <span className="font-mono text-blue-600 dark:text-blue-400 text-sm">{rem.key}</span>
                <input
                  type="number"
                  min={1}
                  value={rem.minutesBefore}
                  onChange={(e) =>
                    updateReminder(rem.key, { minutesBefore: Number(e.target.value) || 1 })
                  }
                  className="w-20 p-1.5 rounded-lg bg-white text-gray-900 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm"
                />
                <span className="text-gray-500 dark:text-gray-400 text-sm">minutes before start</span>
              </div>
              <button
                type="button"
                onClick={() => removeReminder(rem.key)}
                className="text-red-600 text-sm hover:underline"
              >
                Remove
              </button>
            </div>

            <textarea
              value={rem.template}
              onChange={(e) =>
                updateReminder(rem.key, { template: e.target.value.slice(0, MAX_CHARS) })
              }
              placeholder="Hey {firstName}, {eventTitle} starts in {minutesBefore} minutes — see you at {joinUrl}"
              rows={4}
              className="w-full p-3 rounded-lg bg-white text-gray-900 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>{PLACEHOLDER_HELP}</span>
              <span>{rem.template.length}/{MAX_CHARS}</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div className="text-gray-700 dark:text-gray-300">
                Recipients:{' '}
                <strong>
                  {rem.excludedRegistrationIds.length === 0
                    ? `All (${totals.registered})`
                    : `${totals.registered - rem.excludedRegistrationIds.length} of ${totals.registered}`}
                </strong>
                <button
                  type="button"
                  onClick={() => setSelectionFor({ kind: 'reminder', key: rem.key })}
                  className="ml-3 text-blue-600 hover:underline"
                >
                  Edit selection
                </button>
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Delivered {rem.stats.sent} · failed {rem.stats.failed} · skipped {rem.stats.skipped}
              </div>
            </div>
          </div>
        ))}
      </section>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : null}
          {saving ? 'Saving…' : 'Save LinkedIn messaging'}
        </button>
        <button
          type="button"
          onClick={load}
          disabled={saving}
          className="px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center gap-2"
        >
          <RefreshCw size={16} /> Reload
        </button>
      </div>

      {selectionFor && (
        <RecipientSelectionModal
          registrations={registrations}
          excludedIds={
            selectionFor.kind === 'broadcast'
              ? messaging.broadcast.excludedRegistrationIds
              : messaging.reminders.find((r) => r.key === (selectionFor as any).key)
                  ?.excludedRegistrationIds ?? []
          }
          onClose={() => setSelectionFor(null)}
          onSave={(excludedIds) => {
            if (selectionFor.kind === 'broadcast') {
              updateBroadcast({ excludedRegistrationIds: excludedIds });
            } else {
              updateReminder(selectionFor.key, { excludedRegistrationIds: excludedIds });
            }
            setSelectionFor(null);
          }}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Recipient selection modal — default all checked, uncheck to exclude
// ─────────────────────────────────────────────────────────────
function RecipientSelectionModal({
  registrations,
  excludedIds,
  onClose,
  onSave,
}: {
  registrations: WebinarRegistration[];
  excludedIds: string[];
  onClose: () => void;
  onSave: (excludedIds: string[]) => void;
}) {
  const [excluded, setExcluded] = useState<Set<string>>(new Set(excludedIds));
  const [filter, setFilter] = useState('');

  const visible = useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return registrations;
    return registrations.filter((r) =>
      `${r.fullName} ${r.email} ${r.company || ''}`.toLowerCase().includes(f)
    );
  }, [registrations, filter]);

  const toggle = (id: string) => {
    const next = new Set(excluded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExcluded(next);
  };

  const selectAll = () => setExcluded(new Set());
  const selectNone = () => setExcluded(new Set(registrations.map((r) => r._id)));
  const selectOnlyWithLinkedIn = () =>
    setExcluded(new Set(registrations.filter((r) => !r.linkedInUrl).map((r) => r._id)));

  const selectedCount = registrations.length - excluded.size;

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Choose recipients</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl leading-none">
            ×
          </button>
        </div>

        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-wrap gap-2 items-center text-sm">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by name / email / company"
            className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-white text-gray-900 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
          <button onClick={selectAll} className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">All</button>
          <button onClick={selectNone} className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">None</button>
          <button onClick={selectOnlyWithLinkedIn} className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">Only with LinkedIn URL</button>
          <span className="text-blue-600 dark:text-blue-400 font-semibold">
            {selectedCount}/{registrations.length} selected
          </span>
        </div>

        <div className="overflow-y-auto flex-1 divide-y divide-gray-100 dark:divide-gray-700">
          {visible.map((r) => {
            const checked = !excluded.has(r._id);
            return (
              <label key={r._id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                <input type="checkbox" checked={checked} onChange={() => toggle(r._id)} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-900 dark:text-white">
                    {r.fullName}{' '}
                    {!r.linkedInUrl && <span className="text-amber-600 dark:text-amber-400 text-xs">(no LinkedIn URL)</span>}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {r.email} · {r.company || '—'}
                  </div>
                </div>
              </label>
            );
          })}
          {visible.length === 0 && (
            <p className="p-6 text-center text-gray-500 dark:text-gray-400 text-sm">No registrants match.</p>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
            Cancel
          </button>
          <button
            onClick={() => onSave(Array.from(excluded))}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            Apply selection
          </button>
        </div>
      </div>
    </div>
  );
}