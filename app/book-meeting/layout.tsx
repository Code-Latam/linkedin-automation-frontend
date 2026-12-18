import type { Metadata } from "next";

// The page itself is a client component; metadata is exported from this
// server layout instead. Canonical prevents inheriting the homepage one.
export const metadata: Metadata = {
  title: "Book a Meeting | Astrolab Meeting Maker",
  description:
    "Book a demo or discovery call with the Astrolab Meeting Maker team.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/book-meeting" },
};

export default function BookMeetingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}