// components/landing/social-proof.tsx
// Condensed reviews + case-study teasers on the homepage. Reviews render
// first (when approved reviews exist), case studies always.
import Link from "next/link";
import { getPublicReviews } from "@/lib/reviews";
import { caseStudies } from "@/lib/text/caseStudies";

export default async function SocialProof() {
  const reviews = await getPublicReviews(3);

  return (
    <section className="py-20 px-6 bg-black" id="results">
      <div className="max-w-6xl mx-auto">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Results our clients talk about
          </h2>
          <p className="text-gray-400 mt-3 max-w-2xl mx-auto">
            Reviews and case studies from professional service firms using Meeting
            Maker to turn intent into qualified meetings.
          </p>
        </div>

        {reviews.length > 0 && (
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col"
              >
                <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={star <= review.rating ? "text-cyan-400" : "text-gray-700"}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-gray-200 leading-relaxed flex-1 line-clamp-5">
                  &ldquo;{review.text}&rdquo;
                </p>
                <div className="mt-5 pt-4 border-t border-white/10">
                  <p className="font-semibold text-white">{review.name}</p>
                  {review.company && (
                    <p className="text-sm text-gray-400">{review.company}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 grid sm:grid-cols-2 gap-6">
          {caseStudies.map((cs) => (
            <Link
              key={cs.slug}
              href="/results"
              className="group bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-cyan-500/40 transition"
            >
              <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">
                Case study
              </p>
              <h3 className="text-xl font-bold text-white mt-2 group-hover:text-cyan-300 transition">
                {cs.title}
              </h3>
              <p className="mt-3 text-gray-400 text-sm">{cs.industry}</p>
              <p className="mt-4 text-cyan-400 text-sm font-medium">
                Read the full story →
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}