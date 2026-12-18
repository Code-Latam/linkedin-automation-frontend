import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/styles/globals.css";
import StoreProvider from "@/components/providers/storeProvider";
import { pagesMetaData } from "@/lib/metadata";
import Script from "next/script";

// Add viewport configuration
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2563eb",
};

// Get main metadata with safe fallbacks
const mainMetadata = pagesMetaData.main;

// Enhance metadata with additional SEO fields
export const metadata: Metadata = {
  metadataBase: new URL("https://www.meetingmaker.tech"),
  title: mainMetadata.title || "Astrolab Meeting Maker",
  description: mainMetadata.description || "AI-powered Revenue automation",
  icons: mainMetadata.icons,
  openGraph: mainMetadata.openGraph,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // NOTE: no root-level canonical here — it was inherited by every page that
  // didn't override it, canonicalizing all of them to the homepage
  // (GSC "Alternate page with proper canonical tag"). Each page now declares
  // its own canonical instead.
  twitter: {
    card: "summary_large_image",
    title: mainMetadata.title || "Astrolab Meeting Maker",
    description: mainMetadata.description || "AI-powered Revenue outreach automation",
    images: mainMetadata.openGraph?.images,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          {children}
        </StoreProvider>

        <Script
        id="endorsely"
        src="https://assets.endorsely.com/endorsely.js"
        strategy="afterInteractive"
        data-endorsely="ab864022-6efe-4095-953b-729bcd9571a6"
      />
      </body>
    </html>
  );
}
