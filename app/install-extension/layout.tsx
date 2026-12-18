import type { Metadata } from "next";

// The page itself is a client component; metadata is exported from this
// server layout instead. Canonical prevents inheriting the homepage one.
export const metadata: Metadata = {
  title: "Install the Extension | Astrolab Meeting Maker",
  description:
    "Install the Astrolab Meeting Maker Chrome extension to automate your LinkedIn outreach.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/install-extension" },
};

export default function InstallExtensionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}