import Navbar from "@/components/landing/navbar";
import Footer from "@/components/landing/footer";

export const metadata = {
  title: "Data Processing Agreement — Astrolab Meeting Maker",
  description:
    "Data Processing Agreement for customers of Astrolab Meeting Maker.",
};

const UPDATED = "December 28, 2026";
const VERSION = "2026-12-28.1";

export default function Dpa() {
  return (
    <div className="flex min-h-screen flex-col font-sans">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 pt-32 pb-20">
        <h1 className="text-4xl font-bold mb-2 text-gray-900">
          Data Processing Agreement
        </h1>
        <p className="text-sm text-gray-500 mb-8">
          Last updated: {UPDATED} · Version {VERSION}
        </p>

        <p className="mb-6 text-gray-700">
          This Data Processing Agreement (&quot;DPA&quot;) forms part of the
          agreement between you (&quot;Customer&quot;) and Astrolab Meeting
          Maker (&quot;we&quot;, &quot;us&quot;) for the Astrolab Meeting
          Maker platform (the &quot;Service&quot;). It applies when, in
          providing the Service, we process personal data on your instructions
          — for example, lead and contact data you submit, and data collected
          through accounts you connect. Where the GDPR or similar laws apply,
          this DPA satisfies the processor obligations of Article 28.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          1. Roles and Scope
        </h2>
        <p className="mb-3 text-gray-700">
          For the personal data you submit or that is collected through
          connected accounts on your behalf, you are the controller and we are
          the processor. We process this data solely to provide the Service:
          storing lead lists, running the outreach and scheduling automations
          you configure, and showing you results and reports. You remain
          responsible for having a lawful basis for the data you submit.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          2. Instructions and Sub-processors
        </h2>
        <p className="mb-3 text-gray-700">
          We process personal data only on your documented instructions, which
          consist of these terms, your configuration of the Service, and your
          use of the Service. We use sub-processors for hosting, database,
          email delivery, and calendar integration (the categories listed in
          our Privacy Policy). We remain fully liable for our sub-processors&apos;
          performance of their obligations, and we impose data protection
          obligations on them at least as protective as this DPA.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          3. Confidentiality
        </h2>
        <p className="mb-3 text-gray-700">
          Personnel authorized to process your personal data are bound to
          confidentiality and access data only to the extent necessary to
          provide the Service.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          4. Security of Processing
        </h2>
        <p className="mb-3 text-gray-700">
          We implement technical and organizational measures appropriate to the
          risk, including encryption of credentials and tokens in transit and
          at rest, access controls, and regular security reviews. See the
          &quot;Data Security&quot; section of our Privacy Policy for details.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          5. Data Subject Rights
        </h2>
        <p className="mb-3 text-gray-700">
          Taking into account the nature of the processing, we assist you, by
          appropriate technical and organizational measures, in fulfilling your
          obligations to respond to requests from data subjects (access,
          correction, deletion, portability). Requests about data you control
          should be directed to us at{" "}
          <a
            href="mailto:privacy@meetingmaker.tech"
            className="text-blue-600 underline"
          >
            privacy@meetingmaker.tech
          </a>{" "}
          so we can action them on your behalf.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          6. Personal Data Breaches
        </h2>
        <p className="mb-3 text-gray-700">
          We notify you without undue delay after becoming aware of a personal
          data breach affecting your data, and provide information about the
          nature of the breach, the categories concerned, likely consequences,
          and the measures we have taken or propose to take. Where a breach is
          likely to result in a high risk to data subjects, we cooperate with
          you so you can meet your notification obligations.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          7. International Transfers
        </h2>
        <p className="mb-3 text-gray-700">
          The Service is operated in the United States. Where personal data is
          transferred from the EEA, UK, or Switzerland, we rely on applicable
          transfer mechanisms (such as the European Commission&apos;s Standard
          Contractual Clauses where required) and apply appropriate safeguards.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          8. Deletion and Return of Data
        </h2>
        <p className="mb-3 text-gray-700">
          On your instruction, and subject to legal retention requirements, we
          delete personal data we process for you, or return it to you in a
          commonly used format, at the end of providing the Service. Records of
          your agreement to our Terms of Service and Privacy Policy are retained
          as required by law.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          9. Audit and Information
        </h2>
        <p className="mb-3 text-gray-700">
          We make available the information necessary to demonstrate compliance
          with this DPA. On request, we will provide reasonable information
          about our security measures; on-site inspections are limited to
          circumstances required by law or where remote information is
          insufficient.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          10. Liability
        </h2>
        <p className="mb-3 text-gray-700">
          Each party&apos;s liability under this DPA is subject to the
          limitation of liability provisions in our Terms of Service.
        </p>

        <h2 className="text-2xl font-semibold mt-10 mb-3 text-gray-900">
          11. Contact
        </h2>
        <p className="mb-3 text-gray-700">
          Questions about this DPA? Contact us at{" "}
          <a
            href="mailto:privacy@meetingmaker.tech"
            className="text-blue-600 underline"
          >
            privacy@meetingmaker.tech
          </a>
          .
        </p>
      </main>

      <Footer />
    </div>
  );
}