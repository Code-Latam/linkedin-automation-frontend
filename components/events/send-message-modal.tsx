// components/events/send-message-modal.tsx
'use client';

import { useState } from 'react';
import { adminApi } from '@/lib/admin-api';
import type { SendMessageResult } from '@/types/webinar';
import { Loader2, Send, X } from 'lucide-react';

// Real prefill text — the user edits this before sending.
const DEFAULT_SUBJECT = 'Thanks for your interest in our webinars';

const DEFAULT_MESSAGE = `Thank you for showing interest in our previous webinars — we really appreciate it!

Our webinars focus on practical B2B growth: generating leads and booking meetings without a big team, building trust and authority before the sale, and reducing churn to keep customers longer. Recent sessions include "One Person, Full Pipeline: 6 Innovative Tactics to Generate Leads & Meetings Without an Army" and "Are You a Shaolin Monk?" — covering trust, credibility, and retention.

If you missed a webinar or would like to join upcoming ones, you can find them all here and subscribe:

👉 https://www.meetingmaker.tech/events

Thanks again, and hope to see you at the next one!

Best regards,`;

interface SendMessageModalProps {
  eventId: string;
  eventTitle: string;
  registrantCount: number;
  linkedInCount?: number;
  onClose: () => void;
  onSent?: () => void;
}

export default function SendMessageModal({
  eventId,
  eventTitle,
  registrantCount,
  linkedInCount,
  onClose,
  onSent,
}: SendMessageModalProps) {
  const [subject, setSubject] = useState(DEFAULT_SUBJECT);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<SendMessageResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const doSend = async (force: boolean) => {
    setSending(true);
    setError(null);
    try {
      const res = await adminApi.sendWebinarMessage(eventId, {
        subject: subject.trim(),
        message: message.trim(),
        force,
      });
      setResult(res.data.data || res.data);
      onSent?.();
    } catch (err: any) {
      const code = err.response?.data?.error;
      if (code === 'already_sent' && !force) {
        const again = window.confirm(
          'A message was already sent for this webinar. Send it again anyway?'
        );
        if (again) {
          await doSend(true);
          return;
        }
      } else {
        setError(err.response?.data?.message || err.response?.data?.error || err.message);
      }
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = () => {
    if (!subject.trim()) {
      alert('Subject is required');
      return;
    }
    if (!message.trim()) {
      alert('Message is required');
      return;
    }
    if (
      !window.confirm(
        `Send this message to ${registrantCount} registrant(s)` +
          (linkedInCount != null ? ` — email: ${registrantCount}, LinkedIn: ${linkedInCount}` : '') +
          '?'
      )
    ) {
      return;
    }
    doSend(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full mx-4 my-8 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Send Message — Registrants</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
          >
            <X size={20} />
          </button>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          <strong>{eventTitle}</strong> — this will message{' '}
          <strong>{registrantCount}</strong> registrant(s){' '}
          {linkedInCount != null && (
            <>
              by email and <strong>{linkedInCount}</strong> by LinkedIn (those with a LinkedIn
              profile URL).
            </>
          )}
        </p>

        {result ? (
          <div className="space-y-4">
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <p className="font-semibold text-green-800 dark:text-green-300 mb-2">
                Message sent to {result.recipients} registrant(s)
              </p>
              <ul className="text-sm text-green-700 dark:text-green-400 list-disc list-inside">
                <li>
                  Email: {result.email.sent} sent{result.email.failed > 0 ? `, ${result.email.failed} failed` : ''}
                </li>
                <li>
                  LinkedIn: {result.linkedin.sent} sent
                  {result.linkedin.failed > 0 ? `, ${result.linkedin.failed} failed` : ''}
                  {result.linkedin.skipped > 0 ? `, ${result.linkedin.skipped} skipped (no URL)` : ''}
                </li>
              </ul>
            </div>
            {result.errors.length > 0 && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 max-h-48 overflow-y-auto">
                <p className="font-semibold text-red-800 dark:text-red-300 mb-2">
                  {result.errors.length} error(s):
                </p>
                <ul className="text-sm text-red-700 dark:text-red-400 list-disc list-inside">
                  {result.errors.map((e, i) => (
                    <li key={i}>
                      {e.name} ({e.channel}): {e.error}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button
              onClick={onClose}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Subject (email only)
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={14}
                  className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white font-mono text-sm"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Sent as email body and as a LinkedIn message (to those with a profile URL).
                  Emails automatically start with a personalized "Hello {'{name}'}," greeting, so you
                  don't need one in the message. Tokens are substituted in both channels:
                  {'{firstName}'}, {'{eventTitle}'}, {'{startsAt}'}, {'{joinUrl}'}, {'{company}'}.
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-sm text-red-700 dark:text-red-400">
                {error}
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={onClose}
                disabled={sending}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={sending}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                {sending ? 'Sending…' : 'Send Message'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}