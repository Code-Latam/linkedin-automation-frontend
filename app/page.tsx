import Link from "next/link";
import Navbar from "@/components/landing/navbar";
import Hero from "@/components/landing/hero";
import Features from "@/components/landing/features";
import Pricing from "@/components/landing/pricing";
import InstructionalVideos from "@/components/landing/InstructionalVideos";
import SocialProof from "@/components/landing/social-proof";
import Contact from "@/components/landing/contact";
import FAQ from "@/components/landing/faqs";
import Footer from "@/components/landing/footer";
import HowItWorks from "@/components/landing/howitworks";
import type { Metadata } from "next";
import { pagesMetaData } from "@/lib/metadata";
import Script from "next/script";

export const metadata: Metadata = pagesMetaData.home;

export default function Home() {
  // Structured Data: Software Application
  const softwareStructuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Astrolab Meeting Maker",
    "applicationCategory": "BusinessApplication",
    "operatingSystem": "Web, Chrome Extension",
    "description": "AI-powered Revenue automation that finds leads, starts conversations, and books meetings automatically.",
    "offers": {
      "@type": "Offer",
      "price": "150",
      "priceCurrency": "USD",
      "priceValidUntil": "2026-12-31",
      "availability": "https://schema.org/OnlineOnly",
      "eligibleRegion": "Global"
    },
    "featureList": "Automated LinkedIn outreach, AI meeting scheduling, CRM integration, Lead research, Smart conversation management",
    "screenshot": "https://www.meetingmaker.tech/og-image.png",
    "softwareVersion": "2.0"
  };

  // Structured Data: Organization
  const organizationStructuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Astrolab Meeting Maker",
    "url": "https://www.meetingmaker.tech",
    "logo": "https://www.meetingmaker.tech/logo/logo.jpeg",
    "sameAs": [
      "https://www.linkedin.com/showcase/astrolab-meeting-maker/"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "email": "info@meetingmaker.tech",
      "contactType": "customer support",
      "availableLanguage": ["English"]
    }
  };

  // Structured Data: FAQ Page
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How does Meeting Maker work with LinkedIn?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Meeting Maker integrates with LinkedIn via Chrome extension. You can select leads from LinkedIn and our AI agents handle personalized outreach, conversations, and meeting booking automatically."
        }
      },
      {
        "@type": "Question",
        "name": "What's the difference between Pro and Premium plans?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Pro plan includes human-powered lead selection, while Premium adds AI-powered automatic lead selection, priority support, and advanced analytics."
        }
      },
      {
        "@type": "Question",
        "name": "Does Meeting Maker respect LinkedIn limits?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, Meeting Maker respects LinkedIn's daily connection request and message limits to ensure account safety and compliance with LinkedIn's terms of service."
        }
      }
    ]
  };

  return (
    <div className="flex min-h-screen items-center justify-center font-sans">
      {/* Structured Data Scripts - Added for rich search results */}
      <Script
        id="software-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareStructuredData) }}
        strategy="afterInteractive"
      />
      <Script
        id="organization-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationStructuredData) }}
        strategy="afterInteractive"
      />
      <Script
        id="faq-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
        strategy="afterInteractive"
      />

      <main className="w-full">
        <Navbar />
        <Hero />
        <Features />
        <Pricing />
        <InstructionalVideos />
        <SocialProof />
        <HowItWorks />
        <Contact />
        <FAQ />

        {/* Legal links band — not a nav menu item, just links at the end of the page */}
        <section className="border-t border-gray-900/50 bg-black/40">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-6 py-8 sm:flex-row sm:justify-between">
            <p className="text-sm text-gray-400">
              By using Astrolab Meeting Maker, you agree to our policies.
            </p>
            <div className="flex items-center gap-6">
              <Link href="/privacy" className="text-sm font-medium text-neutral-200/80 hover:text-white hover:underline">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-sm font-medium text-neutral-200/80 hover:text-white hover:underline">
                Terms of Service
              </Link>
            </div>
          </div>
        </section>

        <Footer />
      </main>
    </div>
  );
}
