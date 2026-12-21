export interface PublicReview {
  id: string;
  name: string;
  company: string;
  rating: number;
  text: string;
  createdAt: string;
}

interface BackendReview {
  _id: string;
  name: string;
  company?: string;
  rating: number;
  text: string;
  createdAt: string;
}

function mapReview(r: BackendReview): PublicReview {
  return {
    id: r._id,
    name: r.name,
    company: r.company || "",
    rating: r.rating,
    text: r.text,
    createdAt: r.createdAt,
  };
}

/**
 * Fetch the public approved reviews (newest first).
 * Returns [] on error or when the API is unreachable, so the page degrades
 * gracefully to an empty state.
 */
export async function getPublicReviews(limit = 50): Promise<PublicReview[]> {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) return [];

  try {
    const res = await fetch(`${base}/reviews?limit=${limit}`, { cache: "no-store" });
    if (!res.ok) return [];
    const json = await res.json();
    const reviews = Array.isArray(json?.reviews) ? json.reviews : [];
    return reviews.map(mapReview);
  } catch (err) {
    console.error("getPublicReviews error:", err);
    return [];
  }
}

export function formatReviewDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}