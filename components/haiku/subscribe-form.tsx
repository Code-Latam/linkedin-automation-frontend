// components/haiku/subscribe-form.tsx
"use client";

import { useState } from "react";

export default function HaikuSubscribeForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/haiku/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errorMap: Record<string, string> = {
          already_subscribed: "You're already subscribed — a new haiku arrives every Monday.",
          valid_email_required: "Please enter a valid email address.",
        };
        setError(errorMap[data?.error] || data?.error || "Subscription failed. Please try again.");
        setSubmitting(false);
        return;
      }

      setSuccess(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-8 text-center">
        <h3 className="text-2xl font-bold text-white mb-2">You&apos;re subscribed 🍶</h3>
        <p className="text-gray-300">
          We&apos;ve sent a welcome email to <strong>{email}</strong>. Your first weekly
          sales haiku arrives next Monday morning.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-4 max-w-lg mx-auto"
    >
      <h3 className="text-2xl font-bold text-white">Get the Weekly Sales Haiku</h3>
      <p className="text-gray-400 text-sm">
        One small poem about revenue, every Monday morning.
      </p>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Name (optional)</label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 focus:outline-none focus:border-cyan-500"
          placeholder="Jane Doe"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Email *</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 focus:outline-none focus:border-cyan-500"
          placeholder="you@company.com"
        />
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-3">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl font-semibold text-white hover:from-cyan-400 hover:to-blue-400 transition disabled:opacity-50"
      >
        {submitting ? "Subscribing..." : "Subscribe"}
      </button>
    </form>
  );
}