import type { Metadata } from "next";

// The page itself is a client component; metadata is exported from this
// server layout instead. Canonical prevents inheriting the homepage one.
export const metadata: Metadata = {
  title: "Free Tools | Astrolab Meeting Maker",
  description:
    "Free lead-generation and outreach tools from Astrolab Meeting Maker.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/free-tools" },
};

export default function FreeToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}