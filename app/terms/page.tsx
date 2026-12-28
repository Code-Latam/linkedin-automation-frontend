import Navbar from "@/components/landing/navbar";
import Footer from "@/components/landing/footer";
import { pagesMetaData } from "@/lib/metadata";

export const metadata = pagesMetaData.terms;

const UPDATED = "December 28, 2026";
const VERSION = "2026-12-28";

export default function Terms() {
  return (
    <div className="flex min-h-screen flex-col font-sans bg-black text-white">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 pt-32 pb-20">
        <h1 className="text-4xl font-bold mb-2 text-white">Terms of Service</h1>
        <p className="text-sm text-gray-400 mb-8">
          Last updated: {UPDATED} · Version {VERSION}
        </p>

        <p className="mb-6 text-gray-300">
          Welcome to Astrolab Meeting Maker. By creating an account or using our
          platform, browser extension, or booking pages, you agree to these Terms
          of Service. Please read them carefully.
        </p>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">1. The Service</h2>
          <p className="text-gray-300">
            Astrolab Meeting Maker provides an AI-powered revenue automation
            platform that helps users find leads, run automated outreach, manage
            conversations, and schedule meetings through connected calendars and
            public booking pages. We may modify, suspend, or discontinue features
            at any time.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">2. Account Responsibilities</h2>
          <p className="text-gray-300">
            You are responsible for maintaining the confidentiality of your account
            credentials and for all activity under your account. You must provide
            accurate information, keep it up to date, and notify us promptly of
            any unauthorized use. Accounts may not be shared.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">3. Acceptable Use and Automated Outreach</h2>
          <p className="mb-2 text-gray-300">
            The Service performs automated outreach and messaging on your behalf.
            You are solely responsible for:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-300">
            <li>Complying with all applicable laws and regulations governing outreach, including anti-spam and privacy laws relevant to your jurisdiction.</li>
            <li>Complying with the terms of service of any third-party platform you connect or send through.</li>
            <li>Ensuring you have a lawful basis to contact the recipients you target.</li>
            <li>Honoring opt-out or unsubscribe requests from recipients.</li>
          </ul>
          <p className="mt-2 text-gray-300">
            You agree not to use the Service to send unlawful, deceptive,
            harassing, or harmful content, or to target recipients who have asked
            not to be contacted. We may suspend or terminate accounts that abuse
            the Service.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">4. Third-Party Services and Connected Accounts</h2>
          <p className="text-gray-300">
            The Service integrates with third-party services (such as calendar,
            email, and professional network providers). Your use of those services
            is governed by their own terms and privacy policies. We are not
            responsible for third-party services, and your connected accounts may
            be restricted or disconnected by the provider at any time — including
            for revoked access tokens. You are responsible for re-authorizing
            connections when needed.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">5. User Content</h2>
          <p className="text-gray-300">
            You retain ownership of lead lists, messages, and other content you
            submit (&quot;User Content&quot;). By submitting User Content, you grant
            us a limited license to process, store, and transmit it solely to
            provide the Service to you. You represent that you have the rights to
            the User Content you submit.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">6. Booking Pages</h2>
          <p className="text-gray-300">
            You may publish a public booking page linked to your calendars. You
            are responsible for the scheduling settings, working hours, and
            notification settings you configure. If your calendar connection
            fails, you may designate a backup booking URL, which prospects will be
            directed to automatically.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">7. Fees and Billing</h2>
          <p className="mb-3 text-gray-300">
            Paid plans are billed in advance according to the pricing you selected
            at signup. We may change pricing with notice; continued use after a
            price change constitutes acceptance. You are responsible for all taxes
            associated with your use of the Service.
          </p>
          <p className="text-gray-300">
            <strong>Refunds.</strong> Subscription fees are charged in advance for
            each billing period (monthly plans renew on the anniversary of your
            signup date each month). You may cancel at any time; cancellation stops
            future renewals, and you retain access through the end of the current
            paid period.{" "}
            <strong>
              No refunds or credits are issued for any partial billing period. If
              you cancel after a billing period has begun, the fee for that period
              is non-refundable.
            </strong>{" "}
            Nothing in this section limits any rights you have under applicable
            law.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">8. Intellectual Property</h2>
          <p className="text-gray-300">
            All software, content, trademarks, and materials provided by Astrolab
            Meeting Maker are owned by us or our licensors and protected by
            intellectual property laws. No license is granted to you other than
            the limited right to use the Service as described in these Terms.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">9. Privacy</h2>
          <p className="text-gray-300">
            Your use of the Service is also governed by our{" "}
            <a href="/privacy" className="text-blue-400 underline">Privacy Policy</a>,
            which describes how we collect, use, and protect your data.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">10. Disclaimers</h2>
          <p className="text-gray-300">
            The Service is provided &quot;as is&quot; and &quot;as available&quot;
            without warranties of any kind. We do not guarantee specific outreach
            results, meeting outcomes, uptime, or that the Service will be
            uninterrupted or error-free. Third-party platforms may change their
            rules or technical behavior at any time, which may affect the Service.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">11. Limitation of Liability</h2>
          <p className="text-gray-300">
            To the maximum extent permitted by law, Astrolab Meeting Maker is not
            liable for any indirect, incidental, special, consequential, or
            punitive damages, or for lost profits, data, or business opportunities,
            arising from your use or inability to use the Service. Our total
            liability for any claim is limited to the amounts you paid us in the
            twelve months preceding the claim.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">12. Indemnification</h2>
          <p className="text-gray-300">
            You agree to indemnify and hold harmless Astrolab Meeting Maker from
            claims arising out of your use of the Service, your User Content, your
            outreach to third parties, or your violation of these Terms.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">13. Termination</h2>
          <p className="text-gray-300">
            You may stop using the Service and close your account at any time. We
            may suspend or terminate your access if you violate these Terms or
            abuse the Service. Upon termination, your right to use the Service
            ends, and we may delete your data in accordance with our Privacy
            Policy.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">14. Changes to These Terms</h2>
          <p className="text-gray-300">
            We may update these Terms from time to time. The &quot;Last
            updated&quot; date above reflects the latest revision. Continued use of
            the Service after changes constitutes acceptance of the updated Terms.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">15. Governing Law</h2>
          <p className="text-gray-300">
            These Terms are governed by the laws of the State of Wyoming, without
            regard to conflict-of-law principles. Any dispute arising out of or
            relating to these Terms or the Service shall be brought exclusively in
            the state or federal courts located in Wyoming, and you consent to the
            personal jurisdiction of those courts.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-blue-400">16. Contact</h2>
          <p className="text-gray-300">
            Questions about these Terms? Contact us at{" "}
            <a href="mailto:info@meetingmaker.tech" className="text-blue-400 underline">
              info@meetingmaker.tech
            </a>.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}