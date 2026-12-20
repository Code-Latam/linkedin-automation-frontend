// components/haiku/unsubscribe-handler.tsx
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Handles ?unsub=<email> links from the haiku emails: calls the unsubscribe
 * endpoint once and shows a confirmation. Rendered inside <Suspense> since
 * it uses useSearchParams.
 */
export default function HaikuUnsubscribeHandler() {
  const searchParams = useSearchParams();
  const email = searchParams.get("unsub");

  const [state, setState] = useState<"idle" | "working" | "done" | "error">("idle");

  useEffect(() => {
    if (!email) return;
    let cancelled = false;

    (async () => {
      setState("working");
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/haiku/unsubscribe`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          }
        );
        if (!cancelled) setState(res.ok ? "done" : "error");
      } catch {
        if (!cancelled) setState("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [email]);

  if (!email || state === "idle") return null;

  if (state === "working") {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center text-gray-300">
        Unsubscribing…
      </div>
    );
  }

  if (state === "done") {
    return (
      <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6 text-center">
        <p className="text-white font-semibold">You&apos;ve been unsubscribed.</p>
        <p className="text-gray-400 text-sm mt-1">
          You won&apos;t receive the weekly haiku anymore — but the archive below stays open.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-6 text-center">
      <p className="text-red-400 text-sm">
        We couldn&apos;t unsubscribe that address. Please try again from your email.
      </p>
    </div>
  );
}