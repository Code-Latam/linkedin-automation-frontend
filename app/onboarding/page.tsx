// /app/onboarding/page.tsx

"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const WHOP_URLS: Record<string, Record<string, string | undefined>> = {
  intentRadar: {
    month: process.env.NEXT_PUBLIC_WHOP_LEADGEN_MONTHLY,
    year: process.env.NEXT_PUBLIC_WHOP_LEADGEN_YEARLY,
  },
  meetingMaker: {
    month: process.env.NEXT_PUBLIC_WHOP_PREMIUM_MONTHLY,
    year: process.env.NEXT_PUBLIC_WHOP_PREMIUM_YEARLY,
  },
  agency: {
    month: process.env.NEXT_PUBLIC_WHOP_AGENCY_MONTHLY,
    year: process.env.NEXT_PUBLIC_WHOP_AGENCY_YEARLY,
  },
};

// Free-trial checkout (14-day trial, card on file, charged at trial end).
// Monthly only — Intent Radar and Agency have no trial.
const TRIAL_CHECKOUT_URL = process.env.NEXT_PUBLIC_WHOP_PREMIUM_TRIAL_MONTHLY;

const TRIAL_DAYS = 14;

type Plan = "intentRadar" | "meetingMaker" | "agency";
type Interval = "month" | "year";

type GoalType =
  | "book_meeting"
  | "schedule_demo"
  | "email_reply"
  | "subscription"
  | "download_resource"
  | "referral_request"
  | "write_article"
  | "send_dm"
  | "follow_me"
  | "custom";

const GOAL_OPTIONS: { value: GoalType; label: string }[] = [
  { value: "book_meeting", label: "Book a meeting" },
  { value: "schedule_demo", label: "Schedule a demo" },
  { value: "email_reply", label: "Get an email reply" },
  { value: "subscription", label: "Subscription signup" },
  { value: "download_resource", label: "Download a resource" },
  { value: "referral_request", label: "Request a referral" },
  { value: "write_article", label: "Write an article" },
  { value: "send_dm", label: "Send a DM" },
  { value: "follow_me", label: "LinkedIn follow" },
  { value: "custom", label: "Custom goal" },
];

const LINK_FIELDS: Record<
  GoalType,
  { show: boolean; label: string; placeholder: string }
> = {
  book_meeting: {
    show: true,
    label: "Booking link",
    placeholder: "https://cal.com/you/intro",
  },
  schedule_demo: {
    show: true,
    label: "Demo booking link",
    placeholder: "https://cal.com/you/demo",
  },
  subscription: {
    show: true,
    label: "Checkout link",
    placeholder: "https://buy.stripe.com/...",
  },
  download_resource: {
    show: true,
    label: "Resource download link",
    placeholder: "https://yourdomain.com/guide.pdf",
  },
  referral_request: {
    show: true,
    label: "Contact email or link",
    placeholder: "mailto:you@company.com",
  },
  follow_me: {
    show: true,
    label: "LinkedIn profile",
    placeholder: "https://linkedin.com/in/you",
  },
  email_reply: { show: false, label: "", placeholder: "" },
  send_dm: { show: false, label: "", placeholder: "" },
  write_article: { show: false, label: "", placeholder: "" },
  custom: { show: false, label: "", placeholder: "" },
};

const GOAL_HINTS: Partial<Record<GoalType, string>> = {
  email_reply: "Your agent will ask for the prospect's email address.",
  send_dm: "Your agent will ask the prospect to accept a DM conversation.",
  write_article:
    "Your agent will produce a short article and get it approved by the prospect.",
  custom:
    "You'll be able to define exactly what counts as a conversion after signup.",
};

function OnboardingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const plan = (searchParams.get("plan") || "meetingMaker") as Plan;
  const interval = (searchParams.get("interval") || "month") as Interval;
  const wantsTrial = searchParams.get("trial") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [goalType, setGoalType] = useState<GoalType>("book_meeting");
  const [fulfillmentLink, setFulfillmentLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [submittingTrial, setSubmittingTrial] = useState(false);
  const [error, setError] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // intentRadar = no agents -> hide goal fields
  const supportsAgents = plan !== "intentRadar";
  const linkField = LINK_FIELDS[goalType];
  const goalHint = GOAL_HINTS[goalType];

  // Free trial: monthly Meeting Maker only — never Intent Radar or Agency
  const trialUrl =
    interval === "month" && plan === "meetingMaker"
      ? TRIAL_CHECKOUT_URL
      : undefined;

  // Clear the link when switching to a goal that doesn't use it
  useEffect(() => {
    if (!linkField.show) setFulfillmentLink("");
  }, [goalType, linkField.show]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await registerAndCheckout(false);
  };

  const handleTrialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await registerAndCheckout(true);
  };

  const registerAndCheckout = async (useTrial: boolean) => {
    setError("");
    if (!acceptedTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }
    if (useTrial) setSubmittingTrial(true);
    else setLoading(true);

    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const body: Record<string, unknown> = {
        email,
        password,
        name: companyName,
        timezone,
        acceptedTerms: true,
      };

      if (website.trim()) body.website = website.trim();

      if (supportsAgents) {
        body.goalType = goalType;
        if (linkField.show && fulfillmentLink.trim()) {
          body.fulfillmentLink = fulfillmentLink.trim();
        }
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        if (data.error === "trial_already_used") {
          throw new Error(
            "This email has already been used for a free trial. Please log in or contact support."
          );
        }
        if (data.error === "consent_required") {
          throw new Error(
            "Please agree to the Terms of Service and Privacy Policy to continue."
          );
        }
        throw new Error(data.error || "Registration failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("email", email);

      const checkoutBase = useTrial
        ? trialUrl
        : WHOP_URLS[plan]?.[interval];
      if (checkoutBase) {
        const url = new URL(checkoutBase);
        url.searchParams.set("email", email);
        window.location.href = url.toString();
        return;
      }

      router.push("/dashboard");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setLoading(false);
      setSubmittingTrial(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-lg bg-black/50 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500";

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-6 py-24">
      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
        <h1 className="text-3xl font-bold text-white mb-6 text-center">
          Create your account
        </h1>

        {error && (
          <div className="mb-4 text-sm text-red-400 text-center">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Company name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            required
            className={inputClass}
          />
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={inputClass}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={inputClass}
          />

          <div>
            <input
              type="url"
              placeholder="Website URL (recommended)"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className={inputClass}
            />
            <p className="text-xs text-gray-500 mt-1">
              We&apos;ll scan your site to auto-fill your company profile and agents.
              Highly recommended.
            </p>
          </div>

          {supportsAgents && (
            <>
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  What will be the goal for your agents?
                </label>
                <select
                  value={goalType}
                  onChange={(e) => setGoalType(e.target.value as GoalType)}
                  className={inputClass}
                >
                  {GOAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {goalHint && (
                  <p className="text-xs text-gray-500 mt-1">{goalHint}</p>
                )}
              </div>

              {linkField.show && (
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    {linkField.label}
                  </label>
                  <input
                    type="url"
                    placeholder={linkField.placeholder}
                    value={fulfillmentLink}
                    onChange={(e) => setFulfillmentLink(e.target.value)}
                    className={inputClass}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Optional now — you can add it later in your agent settings.
                  </p>
                </div>
              )}
            </>
          )}

          <label className="flex items-start gap-3 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-white/20 bg-black/50 text-cyan-500 focus:ring-cyan-500"
            />
            <span>
              I agree to the{" "}
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
              >
                Privacy Policy
              </a>
              .
            </span>
          </label>

          {trialUrl ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleTrialSubmit}
                disabled={loading || submittingTrial || !acceptedTerms}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                {submittingTrial
                  ? "Creating account..."
                  : `Start ${TRIAL_DAYS}-day free trial`}
              </button>
              <p className="text-xs text-gray-500 text-center">
                Full access for {TRIAL_DAYS} days. Your card is charged
                automatically after the trial unless you cancel.
              </p>
              <div className="flex items-center gap-3">
                <div className="flex-1 border-t border-white/10" />
                <span className="text-xs text-gray-500">or</span>
                <div className="flex-1 border-t border-white/10" />
              </div>
              <button
                type="submit"
                disabled={loading || submittingTrial || !acceptedTerms}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </div>
          ) : (
            <button
              type="submit"
              disabled={loading || !acceptedTerms}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          )}
        </form>

        <p className="text-gray-400 text-sm mt-6 text-center">
          Already have an account?{" "}
          <a href="/login" className="text-cyan-400 hover:underline">
            Log in here
          </a>
        </p>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-black text-white">
          Loading...
        </div>
      }
    >
      <OnboardingForm />
    </Suspense>
  );
}