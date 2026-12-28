import Navbar from "@/components/landing/navbar";
import Footer from "@/components/landing/footer";
import { pagesMetaData } from "@/lib/metadata";

export const metadata = pagesMetaData.privacy;

const UPDATED = "December 28, 2026";
const VERSION = "2026-12-28.1";

export default function Privacy() {
  return (
    <div className="flex min-h-screen flex-col font-sans">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 pt-32 pb-20">
        <h1 className="text-4xl font-bold mb-2 text-gray-900">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-8">
          Last updated: {UPDATED} · Version {VERSION}
        </p>

        <p className="mb-6 text-gray-700">
          Astrolab Meeting Maker (&quot;we&quot;, &quot;us&quot;, or &quot;the Service&quot;) provides an
          AI-powered revenue automation platform that helps teams find leads, run
          automated outreach, and book meetings. This Privacy Policy explains what
          information we collect, how we use it, who we share it with, and the
          choices you have.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">1. Information We Collect</h2>
        <p className="mb-3 text-gray-700">We collect information in three ways:</p>
        <ul className="list-disc pl-6 space-y-2 text-gray-700">
          <li>
            <strong>Information you provide.</strong> Account details (name, email
            address, company), payment and billing information, and content you
            submit such as lead lists, outreach messages, and meeting scheduling
            preferences.
          </li>
          <li>
            <strong>Information from connected services.</strong> When you connect
            third-party accounts (such as a calendar provider, email provider, or
            professional network), we receive the access you authorize — for
            example calendar event data, contact information of people you outreach,
            and account identifiers needed to operate the automations you configure.
          </li>
          <li>
            <strong>Information collected automatically.</strong> Usage data,
            analytics about outreach activity (sends, opens, replies, bookings),
            device and browser information, and log data.
          </li>
        </ul>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">2. Legal Bases for Processing</h2>
        <p className="mb-3 text-gray-700">
          Where data protection laws such as the GDPR apply, we rely on the
          following legal bases:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-gray-700">
          <li><strong>Contract:</strong> to provide the Service you signed up for, including account management, billing, and support.</li>
          <li><strong>Legitimate interests:</strong> to operate, secure, and improve the Service, and to carry out the automated outreach you configure. For business outreach, our legitimate interest is helping companies reach professionally relevant business contacts; we balance this against recipients&apos; interests by targeting business contexts only, keeping messages relevant to the recipient&apos;s role, and honoring every opt-out or unsubscribe request promptly.</li>
          <li><strong>Consent:</strong> where processing is based on consent (for example, optional marketing communications), you may withdraw it at any time.</li>
          <li><strong>Legal obligation:</strong> to meet tax, accounting, and other legal requirements.</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">3. How We Use Information</h2>
        <ul className="list-disc pl-6 space-y-2 text-gray-700">
          <li>To provide and operate the Service, including running the automation agents and scheduling integrations you configure.</li>
          <li>To send transactional communications: meeting confirmations, booking notifications, password resets, and service alerts.</li>
          <li>To provide support and respond to your requests.</li>
          <li>To monitor security, prevent abuse, and enforce our Terms of Service.</li>
          <li>To improve reliability, performance, and product features.</li>
        </ul>
        <p className="mt-3 text-gray-700">We do not sell your personal information.</p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">4. Automated Outreach and Messaging</h2>
        <p className="mb-3 text-gray-700">
          A core feature of the Service is automated outreach on your behalf. When
          you enable an automation agent, it may send messages, connection
          requests, or emails to third parties using data you supply or data
          collected through your connected accounts. You are responsible for the
          recipients you target and for complying with applicable laws and
          third-party platform rules (see our Terms of Service). We process this
          activity data solely to operate the Service for you.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">5. Third-Party Services</h2>
        <p className="mb-3 text-gray-700">We rely on trusted processors to run the Service:</p>
        <ul className="list-disc pl-6 space-y-2 text-gray-700">
          <li><strong>Calendar providers</strong> (e.g. Google, Microsoft) — to read availability and create calendar events for booked meetings.</li>
          <li><strong>Email delivery providers</strong> — to send transactional and outreach emails on your behalf.</li>
          <li><strong>Infrastructure and analytics providers</strong> — for hosting, database, and monitoring services.</li>
        </ul>
        <p className="mt-3 text-gray-700">
          When you connect your own accounts to third-party platforms, those
          platforms&apos; privacy policies also apply to the data exchanged. We
          encourage you to review them.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">6. Data Sharing</h2>
        <p className="mb-3 text-gray-700">
          We do not sell your personal information. We share data only: (a) with
          the service providers listed above, under contractual obligations to
          protect it; (b) when you explicitly connect or share data with a
          third party (for example, a prospect receiving your outreach or booking
          page); or (c) when required by law or to protect our rights, users, or
          the public.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">7. Data Retention</h2>
        <p className="mb-3 text-gray-700">
          We retain account and activity data for as long as your account is
          active. If you close your account or disconnect a service, we delete or
          de-identify the associated personal data within 90 days, except where
          retention is required for legal, security, or billing purposes (in
          which case retention is limited to the period the law requires).
          Outreach and meeting records are kept to support your CRM history and
          reporting until removed at your request. Records of your agreement to
          our Terms of Service and this Privacy Policy are retained even after
          account deletion.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">8. Cookies</h2>
        <p className="mb-3 text-gray-700">
          The Service uses only strictly functional cookies and similar storage
          (for example, keeping you logged in and remembering interface
          preferences). We do not use advertising, tracking, or third-party
          analytics cookies, so no cookie consent banner is required.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">9. Data Security</h2>
        <p className="mb-3 text-gray-700">
          We use industry-standard safeguards, including encryption of connection
          credentials and tokens in transit and at rest, access controls, and
          regular security reviews. No method of transmission or storage is 100%
          secure, and we cannot guarantee absolute security.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">10. Your Rights and Choices</h2>
        <ul className="list-disc pl-6 space-y-2 text-gray-700">
          <li><strong>Access and portability:</strong> you may request a copy of the personal data we hold about you.</li>
          <li><strong>Correction:</strong> you can update most account information directly in the app.</li>
          <li><strong>Deletion:</strong> you may request deletion of your account and associated data.</li>
          <li><strong>Disconnecting services:</strong> you can disconnect connected accounts at any time from your settings, which stops further data exchange with that provider.</li>
          <li><strong>Opting out of marketing:</strong> marketing emails include an unsubscribe link; service and transactional emails will continue while your account is active.</li>
        </ul>
        <p className="mt-3 text-gray-700">
          To exercise any of these rights, email us at{" "}
          <a href="mailto:privacy@meetingmaker.tech" className="text-blue-600 underline">
            privacy@meetingmaker.tech
          </a>
          . We respond within 30 days and may ask you to verify your identity
          first. If you believe we have not responded appropriately, you have the
          right to lodge a complaint with your local data protection authority.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">11. International Users</h2>
        <p className="mb-3 text-gray-700">
          The Service is operated in the United States. If you access it from
          outside the U.S., your information may be transferred to, stored, and
          processed in the United States, where data protection laws may differ
          from your jurisdiction.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">12. Children&apos;s Privacy</h2>
        <p className="mb-3 text-gray-700">
          The Service is intended for business users aged 18 and older. We do not
          knowingly collect information from children.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">13. Changes to This Policy</h2>
        <p className="mb-3 text-gray-700">
          We may update this Privacy Policy from time to time. The &quot;Last
          updated&quot; date above reflects the latest revision. Continued use of
          the Service after changes constitutes acceptance of the updated policy.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">14. Contact Us</h2>
        <p className="mb-3 text-gray-700">
          Questions about this Privacy Policy or your data? Contact us at{" "}
          <a href="mailto:privacy@meetingmaker.tech" className="text-blue-600 underline">
            privacy@meetingmaker.tech
          </a>{" "}
          or{" "}
          <a href="mailto:info@meetingmaker.tech" className="text-blue-600 underline">
            info@meetingmaker.tech
          </a>.
        </p>
      </main>

      <Footer />
    </div>
  );
}