"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/landing/navbar";

const API = process.env.NEXT_PUBLIC_API_URL || "https://api.meetingmaker.tech";

type Slot = { start: string; end: string };

type Config = {
  clientName: string;
  timezone: string;
  slotDurationMinutes: number;
  minLeadTimeMinutes: number;
  maxLeadTimeDays: number;
  hasCalendar: boolean;
  calendarIssue?: string | null;
  backupBookingUrl?: string | null;
};

type DayGroup = { label: string; slots: Slot[] };

function groupByDay(slots: Slot[]): DayGroup[] {
  const map = new Map<string, Slot[]>();
  for (const s of slots) {
    const d = new Date(s.start);
    const key = d.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(s);
  }
  return Array.from(map.entries()).map(([label, daySlots]) => ({ label, slots: daySlots }));
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export default function BookingPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token;

  const [config, setConfig] = useState<Config | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [form, setForm] = useState({ name: "", email: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  // If the host configured a backup booking URL and the calendar-backed page
  // is broken, send the prospect there instead of dead-ending them.
  const backupUrl = config?.backupBookingUrl || null;
  useEffect(() => {
    if (!backupUrl) return;
    const broken = !config?.hasCalendar && config?.calendarIssue === "reconnect_required";
    if (broken) {
      setRedirecting(true);
      const timer = setTimeout(() => {
        window.location.href = backupUrl;
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [backupUrl, config?.hasCalendar, config?.calendarIssue]);

  const dateRange = useMemo(() => {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 21);
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  }, []);

  useEffect(() => {
    if (!token) return;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/booking/${token}`);
        if (!res.ok) throw new Error("not_found");
        const data = await res.json();
        setConfig(data);

        if (data.hasCalendar) {
          const slotsRes = await fetch(
            `${API}/booking/${token}/slots?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`
          );
          if (slotsRes.ok) {
            const slotsData = await slotsRes.json();
            setSlots(slotsData.slots || []);
          } else {
            setSlotsError("Could not load availability. Please try again.");
          }
        }
      } catch {
        setError("This booking page is not available.");
      } finally {
        setLoading(false);
      }
    })();
  }, [token, dateRange]);

  const days = useMemo(() => groupByDay(slots), [slots]);

  const submit = async () => {
    if (!selectedSlot) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(`${API}/booking/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prospectName: form.name,
          prospectEmail: form.email,
          prospectNotes: form.notes,
          start: selectedSlot.start,
          end: selectedSlot.end,
          idempotencyKey: `${token}-${selectedSlot.start}`,
          personId: new URLSearchParams(window.location.search).get("person") || null,
        }),
      });
      if (res.ok) {
        setConfirmed(true);
      } else {
        const data = await res.json().catch(() => ({}));
        if (data.error === "slot_unavailable") {
          setSubmitError("That time is no longer available. Please pick another.");
        } else if (data.error === "calendar_reauth_required") {
          if (config?.backupBookingUrl) {
            setRedirecting(true);
            setTimeout(() => {
              window.location.href = config.backupBookingUrl as string;
            }, 2000);
          } else {
            setSubmitError("The host's calendar connection needs to be reconnected. Please try again later or contact them directly.");
          }
        } else {
          setSubmitError("Could not book that time. Please try again.");
        }
      }
    } catch {
      setSubmitError("Could not reach the booking service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <section className="relative py-16 min-h-screen pt-32 md:pt-36 lg:pt-40 bg-gray-50">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900">
              {confirmed ? "You're booked!" : config ? `Book a time with ${config.clientName}` : "Book a time"}
            </h1>
            <p className="mt-3 text-gray-600">
              {confirmed
                ? "We've sent a calendar invitation. We look forward to speaking with you."
                : "Select a time that works for you. The meeting will be added to the calendar automatically."}
            </p>
          </div>

          {loading && <p className="text-center text-gray-500">Loading availability…</p>}
          {error && <p className="text-center text-gray-500">{error}</p>}

          {!loading && !error && !confirmed && config && !config.hasCalendar && (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
              {config.calendarIssue === "reconnect_required" ? (
                <>
                  <p className="text-gray-700 font-medium">This booking page is temporarily unavailable.</p>
                  {redirecting ? (
                    <p className="text-gray-500 mt-2">
                      Taking you to the host's backup booking page…{" "}
                      <a href={backupUrl as string} className="text-blue-600 underline">
                        Click here if nothing happens.
                      </a>
                    </p>
                  ) : backupUrl ? (
                    <p className="text-gray-500 mt-2">
                      Redirecting you to the host's backup booking page…{" "}
                      <a href={backupUrl} className="text-blue-600 underline">
                        Click here to continue.
                      </a>
                    </p>
                  ) : (
                    <p className="text-gray-500 mt-2">
                      The host's calendar connection needs to be reconnected. Please try again later or contact them directly.
                    </p>
                  )}
                </>
              ) : (
                <p className="text-gray-500">This booking page isn't ready to accept bookings yet. Please check back later.</p>
              )}
            </div>
          )}

          {!loading && !error && !confirmed && config?.hasCalendar && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-semibold text-gray-800 mb-3">1. Pick a time</h2>
                {days.length === 0 ? (
                  <p className="text-gray-500">{slotsError || "No available times in the next 3 weeks."}</p>
                ) : (
                  <div className="space-y-5 max-h-96 overflow-y-auto pr-1">
                    {days.map((day) => (
                      <div key={day.label}>
                        <p className="text-sm font-medium text-gray-500 mb-2">{day.label}</p>
                        <div className="flex flex-wrap gap-2">
                          {day.slots.map((slot) => (
                            <button
                              key={slot.start}
                              onClick={() => setSelectedSlot(slot)}
                              className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                                selectedSlot?.start === slot.start
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "bg-white text-gray-700 border-gray-300 hover:border-blue-400"
                              }`}
                            >
                              {formatTime(slot.start)}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-semibold text-gray-800 mb-3">2. Your details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Full name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 bg-white"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 bg-white"
                  />
                </div>
                <textarea
                  placeholder="Anything we should know? (optional)"
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  rows={3}
                  className="mt-3 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-y text-gray-900 bg-white"
                />
              </div>

              {submitError && <p className="text-sm text-red-600">{submitError}</p>}

              <button
                onClick={submit}
                disabled={!selectedSlot || !form.name || !form.email || submitting}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? "Booking…" : "Confirm booking"}
              </button>
            </div>
          )}

          {confirmed && (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
              <p className="text-gray-700">
                Thanks, {form.name}. Your meeting is confirmed on{" "}
                <strong>{selectedSlot ? formatTime(selectedSlot.start) : ""}</strong>.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
