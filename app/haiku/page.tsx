// app/haiku/page.tsx
import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/landing/navbar";
import HaikuSubscribeForm from "@/components/haiku/subscribe-form";
import HaikuUnsubscribeHandler from "@/components/haiku/unsubscribe-handler";
import { getPublicHaikus, formatHaikuWeek } from "@/lib/haiku";

export const metadata: Metadata = {
  title: "Weekly Sales Haiku | Meeting Maker",
  description:
    "One small haiku about sales and revenue every Monday — English, Japanese, and a quiet meaning. Subscribe free.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/haiku" },
};

export default async function HaikuPage() {
  const haikus = await getPublicHaikus(50);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 pt-32 pb-24">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white">Weekly Sales Haiku</h1>
          <p className="text-gray-400 mt-3 max-w-xl mx-auto">
            One small poem about revenue, every Monday morning. Quiet, Japanese,
            and always about the deal.
          </p>
        </div>

        <div className="mt-10 space-y-6">
          <Suspense fallback={null}>
            <HaikuUnsubscribeHandler />
          </Suspense>
          <HaikuSubscribeForm />
        </div>

        <section className="mt-16">
          <h2 className="text-2xl font-bold text-white mb-6">Past haiku</h2>

          {haikus.length === 0 && (
            <p className="text-gray-400 text-center">
              The first haiku arrives next Monday — subscribe above to receive it.
            </p>
          )}

          <div className="space-y-6">
            {haikus.map((haiku) => (
              <HaikuCard key={haiku.id} haiku={haiku} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function HaikuCard({
  haiku,
}: {
  haiku: Awaited<ReturnType<typeof getPublicHaikus>>[number];
}) {
  const weekStr = formatHaikuWeek(haiku.weekOf || haiku.sentAt);

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
      <p className="text-lg italic text-white whitespace-pre-line leading-relaxed">
        {haiku.english}
      </p>

      {haiku.japanese && (
        <p className="mt-4 text-gray-300">{haiku.japanese}</p>
      )}

      {haiku.note && (
        <p className="mt-4 text-sm text-gray-500">— {haiku.note}</p>
      )}

      {haiku.action && (
        <div className="mt-5 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
          <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold mb-1">
            Today&apos;s action
          </p>
          <p className="text-white font-medium">{haiku.action}</p>
        </div>
      )}

      {weekStr && (
        <p className="mt-4 text-xs text-gray-600">{weekStr}</p>
      )}
    </div>
  );
}