// components/reviews/review-form.tsx
"use client";

import { useState } from "react";

const ERROR_MAP: Record<string, string> = {
  name_required: "Please enter your name.",
  valid_email_required: "Please enter a valid email address.",
  review_text_required: "Please write a short review before submitting.",
  invalid_rating: "Please choose a rating between 1 and 5.",
};

export default function ReviewForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, rating, text }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(ERROR_MAP[data?.error] || "Submission failed. Please try again.");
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
        <h3 className="text-2xl font-bold text-white mb-2">Thank you!</h3>
        <p className="text-gray-300">
          Your review has been submitted and will appear on the site after a quick
          review.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-4"
    >
      <h3 className="text-2xl font-bold text-white">Share your experience</h3>
      <p className="text-gray-400 text-sm">
        Used Meeting Maker? Tell others what worked. Reviews are published after a
        quick moderation pass.
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 focus:outline-none focus:border-cyan-500"
            placeholder="Jane Doe"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Company (optional)
          </label>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 focus:outline-none focus:border-cyan-500"
            placeholder="Acme Inc."
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Email * <span className="text-gray-500">(not published)</span>
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 focus:outline-none focus:border-cyan-500"
          placeholder="you@company.com"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Rating *
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              className={`text-2xl transition ${
                star <= rating ? "text-cyan-400" : "text-gray-600 hover:text-gray-400"
              }`}
            >
              ★
            </button>
          ))}
          <span className="self-center ml-2 text-sm text-gray-400">
            {rating}/5
          </span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Your review *
        </label>
        <textarea
          required
          rows={4}
          maxLength={2000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full p-3 rounded-xl bg-white/10 text-white border border-white/20 focus:outline-none focus:border-cyan-500"
          placeholder="What results did you get? What would you tell someone considering Meeting Maker?"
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
        {submitting ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}