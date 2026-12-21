// app/results/page.tsx
import type { Metadata } from "next";
import Navbar from "@/components/landing/navbar";
import ReviewForm from "@/components/reviews/review-form";
import { getPublicReviews, formatReviewDate } from "@/lib/reviews";
import { caseStudies } from "@/lib/text/caseStudies";

export const metadata: Metadata = {
  title: "Results & Reviews | Meeting Maker",
  description:
    "Client reviews and case studies: how professional service firms use Meeting Maker's Intent Radar, AI outreach and approval workflows to book qualified meetings.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/results" },
};

export default async function ResultsPage() {
  const reviews = await getPublicReviews(50);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <main className="max-w-4xl mx-auto px-6 pt-32 pb-24">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white">Results &amp; Reviews</h1>
          <p className="text-gray-400 mt-3 max-w-2xl mx-auto">
            What clients say about Meeting Maker — and two detailed stories of how
            professional service firms turn intent into qualified meetings.
          </p>
        </div>

        {/* ── Reviews first ─────────────────────────────────────── */}
        {reviews.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold text-white mb-6">Client reviews</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          </section>
        )}

        {/* ── Review submission ─────────────────────────────────── */}
        <section className="mt-16">
          <ReviewForm />
        </section>

        {/* ── Case studies ──────────────────────────────────────── */}
        <section className="mt-20">
          <h2 className="text-2xl font-bold text-white mb-6">Case studies</h2>
          <div className="space-y-10">
            {caseStudies.map((cs) => (
              <CaseStudyCard key={cs.slug} cs={cs} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={star <= rating ? "text-cyan-400" : "text-gray-700"}
        >
          ★
        </span>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: Awaited<ReturnType<typeof getPublicReviews>>[number] }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col">
      <Stars rating={review.rating} />
      <p className="mt-4 text-gray-200 leading-relaxed flex-1">
        &ldquo;{review.text}&rdquo;
      </p>
      <div className="mt-5 pt-4 border-t border-white/10">
        <p className="font-semibold text-white">{review.name}</p>
        {review.company && (
          <p className="text-sm text-gray-400">{review.company}</p>
        )}
        {review.createdAt && (
          <p className="text-xs text-gray-600 mt-1">
            {formatReviewDate(review.createdAt)}
          </p>
        )}
      </div>
    </div>
  );
}

function CaseStudyCard({ cs }: { cs: (typeof caseStudies)[number] }) {
  return (
    <article className="bg-white/5 border border-white/10 rounded-2xl p-8">
      <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">
        {cs.industry}
      </p>
      <h3 className="text-2xl font-bold text-white mt-2">{cs.title}</h3>

      <dl className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
        <div className="bg-white/5 border border-white/10 rounded-xl p-3">
          <dt className="text-gray-500 uppercase tracking-wider text-xs font-semibold">
            Client profile
          </dt>
          <dd className="text-gray-200 mt-1">{cs.clientProfile}</dd>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-3">
          <dt className="text-gray-500 uppercase tracking-wider text-xs font-semibold">
            Solution
          </dt>
          <dd className="text-gray-200 mt-1">{cs.solution}</dd>
        </div>
      </dl>

      <div className="mt-6 space-y-6">
        {cs.sections.map((section) => (
          <div key={section.heading}>
            <h4 className="text-lg font-semibold text-white">{section.heading}</h4>
            {section.paragraphs.map((p, i) => (
              <p key={i} className="mt-2 text-gray-300 leading-relaxed">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-3 list-disc pl-5 space-y-1 text-gray-300">
                {section.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 bg-blue-500/10 border border-blue-500/20 rounded-xl p-5">
        <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold mb-1">
          The takeaway
        </p>
        <p className="text-white leading-relaxed">{cs.takeaway}</p>
      </div>
    </article>
  );
}