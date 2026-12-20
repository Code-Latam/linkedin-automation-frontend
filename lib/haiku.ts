export interface PublicHaiku {
  id: string;
  english: string;
  japanese: string;
  romaji: string;
  note: string;
  weekOf: string | null;
  sentAt: string;
}

interface BackendHaiku {
  _id: string;
  english: string;
  japanese: string;
  romaji?: string;
  note?: string;
  weekOf?: string | null;
  sentAt: string;
}

function mapHaiku(h: BackendHaiku): PublicHaiku {
  return {
    id: h._id,
    english: h.english,
    japanese: h.japanese,
    romaji: h.romaji || "",
    note: h.note || "",
    weekOf: h.weekOf || null,
    sentAt: h.sentAt,
  };
}

/**
 * Fetch the public haiku archive (sent haiku only, newest first).
 * Returns [] on error or when the API is unreachable, so the page degrades
 * gracefully to an empty state.
 */
export async function getPublicHaikus(limit = 50): Promise<PublicHaiku[]> {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) return [];

  try {
    const res = await fetch(`${base}/haiku?limit=${limit}`, { cache: "no-store" });
    if (!res.ok) return [];
    const json = await res.json();
    const haikus = Array.isArray(json?.haikus) ? json.haikus : [];
    return haikus.map(mapHaiku);
  } catch (err) {
    console.error("getPublicHaikus error:", err);
    return [];
  }
}

export function formatHaikuWeek(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}