// app/dashboard/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    endorsely_referral?: string;
  }
}

// ─────────────────────────────────────────────────────────────
// Whop checkout URLs (public links — safe to expose)
// ─────────────────────────────────────────────────────────────
const WHOP_URLS: Record<string, Record<string, string | undefined>> = {
  intentRadar: {
    month: process.env.NEXT_PUBLIC_WHOP_LEADGEN_MONTHLY,
    year: process.env.NEXT_PUBLIC_WHOP_LEADGEN_YEARLY,
  },
  meetingMaker: {
    month: process.env.NEXT_PUBLIC_WHOP_PREMIUM_MONTHLY,
    year: process.env.NEXT_PUBLIC_WHOP_PREMIUM_YEARLY,
  },
  meetingMakerManaged: {
    month: process.env.NEXT_PUBLIC_WHOP_PREMIUM_MANAGEMENT_MONTHLY,
    year: process.env.NEXT_PUBLIC_WHOP_PREMIUM_MANAGEMENT_YEARLY,
  },
  agency: {
    month: process.env.NEXT_PUBLIC_WHOP_AGENCY_MONTHLY,
    year: process.env.NEXT_PUBLIC_WHOP_AGENCY_YEARLY,
  },
};

// Free-trial checkout (card on file, charged when the trial ends).
// Monthly only — Intent Radar and Agency have no trial.
const TRIAL_CHECKOUT_URL = process.env.NEXT_PUBLIC_WHOP_PREMIUM_TRIAL_MONTHLY;

const TRIAL_DAYS = 14;

type Plan = "intentRadar" | "meetingMaker" | "agency";
type UrlPlanKey = Plan | "meetingMakerManaged";
type Interval = "month" | "year";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const [billingInterval, setBillingInterval] = useState<"month" | "year">(
    "month"
  );
  const [managedCheckbox, setManagedCheckbox] = useState(false);

  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => setUser(data))
      .catch(() => {
        localStorage.removeItem("token");
        router.push("/login");
      });
  }, [router]);

  const handleChangePassword = async () => {
    setPasswordError("");

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return;
    }

    setChangePasswordLoading(true);
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/change-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        if (data.error === "current_password_incorrect") {
          setPasswordError("Current password is incorrect");
        } else if (data.error === "password_too_short") {
          setPasswordError("Password must be at least 6 characters");
        } else {
          setPasswordError(data.error || "Failed to change password");
        }
        return;
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowChangePasswordModal(false);
      alert("Password changed successfully!");
    } catch (err) {
      setPasswordError("Something went wrong. Please try again.");
    } finally {
      setChangePasswordLoading(false);
    }
  };

  const handleManageSubscription = () => {
    // Whop billing portal — members manage/cancel their subscription here.
    // Direct link pattern: https://whop.com/@me/settings/orders/ (Whop prompts
    // for login if the member isn't signed in).
    window.open(
      "https://whop.com/@me/settings/orders/",
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleUpgrade = (plan: Plan, interval: Interval = "month") => {
    setLoading(true);

    const finalPlan: UrlPlanKey =
      plan === "meetingMaker" && managedCheckbox
        ? "meetingMakerManaged"
        : plan;

    const checkoutBase = WHOP_URLS[finalPlan]?.[interval];
    if (!checkoutBase) {
      alert("Checkout is not configured for this plan yet.");
      console.error(
        `Missing Whop URL for plan=${finalPlan}, interval=${interval}`
      );
      setLoading(false);
      return;
    }

    const url = new URL(checkoutBase);
    const email = localStorage.getItem("email") || user?.user?.email;
    if (email) url.searchParams.set("email", email);

    window.location.href = url.toString();
  };

  // Resume/start a free trial (monthly Meeting Maker only, never used yet)
  const handleTrial = () => {
    if (!TRIAL_CHECKOUT_URL) {
      alert("The free trial is not configured yet.");
      return;
    }

    setLoading(true);
    const url = new URL(TRIAL_CHECKOUT_URL);
    const email = localStorage.getItem("email") || user?.user?.email;
    if (email) url.searchParams.set("email", email);
    window.location.href = url.toString();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/");
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading dashboard...
      </div>
    );
  }

  const getPlanDisplay = (plan: string) => {
    switch (plan) {
      case "free":
        return "No Plan";
      case "premium":
        return "🎯 Meeting Maker";
      case "agency":
        return "🏢 Agency & Enterprise";
      case "enterprise":
        return "🏢 Enterprise";
      default:
        return plan || "No Plan";
    }
  };

  const hasWhopMembership = !!user.client?.whopMembershipId;
  const isPaidPlan = ["premium", "agency", "enterprise"].includes(
    user.client?.plan
  );
  const isTrialing = user.client?.subscriptionStatus === "trialing";
  const hasValidSubscription = (hasWhopMembership && isPaidPlan) || isTrialing;
  const trialUsed = user.client?.trialUsed === true;

  const hasIntentRadar = user.client?.leadGenSubscribed === true;
  const hasManagedService = user.client?.managedService === true;

  const trialEndDate = user.client?.trialEndsAt
    ? new Date(user.client.trialEndsAt).toLocaleDateString()
    : null;

  // Free users who haven't used their trial can (re)start it from here —
  // covers people who registered but abandoned the Whop trial checkout.
  const canStartTrial =
    !hasValidSubscription &&
    !trialUsed &&
    user.client?.plan === "free" &&
    Boolean(TRIAL_CHECKOUT_URL);

  const meetingMakerMonthly = managedCheckbox ? "$399/mo" : "$199/mo";
  const meetingMakerYearly = managedCheckbox ? "$3,830/yr" : "$1,910/yr";
  const meetingMakerPriceLine = managedCheckbox
    ? billingInterval === "month"
      ? "$399/mo · Includes managed service"
      : "$3,830/yr · Includes managed service"
    : billingInterval === "month"
      ? "$199/mo · Includes Intent Radar"
      : "$1,910/yr · Includes Intent Radar";

  return (
    <div className="min-h-screen px-6 pt-24 pb-24">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold text-white">Dashboard</h1>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Account Information
          </h2>

          <div className="space-y-2 text-gray-300">
            <p>
              <strong>Email:</strong> {user.user.email}
            </p>
            <p>
              <strong>Company:</strong> {user.client?.name || "—"}
            </p>
            <p>
              <strong>Plan:</strong>{" "}
              <span
                className={`
                px-2 py-1 rounded-full text-xs font-medium ml-2
                ${user.client?.plan === "free" ? "bg-gray-600 text-gray-200" : ""}
                ${user.client?.plan === "premium" ? "bg-amber-600 text-white" : ""}
                ${user.client?.plan === "agency" ? "bg-purple-600 text-white" : ""}
                ${user.client?.plan === "enterprise" ? "bg-purple-600 text-white" : ""}
              `}
              >
                {getPlanDisplay(user.client?.plan)}
              </span>
              {user.client?.subscriptionInterval === "year" && (
                <span className="ml-2 text-xs text-green-400">(Yearly)</span>
              )}
            </p>

            {hasManagedService && (
              <p>
                <strong>Managed service:</strong>{" "}
                <span className="px-2 py-1 rounded-full text-xs font-medium ml-2 bg-amber-600 text-white">
                  Active
                </span>
              </p>
            )}

            {hasIntentRadar && (
              <p>
                <strong>Intent Radar:</strong>{" "}
                <span className="px-2 py-1 rounded-full text-xs font-medium ml-2 bg-cyan-600 text-white">
                  Active
                </span>
              </p>
            )}

            {isTrialing && (
              <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                <p className="text-green-400 font-semibold">
                  🎁 Free trial active
                  {trialEndDate && (
                    <> — your card will be charged on {trialEndDate}</>
                  )}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  You have full access to Meeting Maker (including Intent
                  Radar). Cancel anytime before the trial ends and you won&apos;t
                  be charged.
                </p>
              </div>
            )}

            {!hasValidSubscription && trialUsed && user.client?.plan === "free" && (
              <div className="mt-6 p-4 bg-gray-500/10 border border-gray-500/30 rounded-lg">
                <p className="text-gray-300 font-semibold">
                  Your free trial has already been used.
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Choose a paid plan below to continue using Meeting Maker.
                </p>
              </div>
            )}

            {!hasValidSubscription && (
              <div className="mt-6 space-y-4">
                <p className="text-sm text-gray-400">
                  {user.client?.plan === "free"
                    ? "Choose your plan:"
                    : "You need to subscribe to a plan:"}
                </p>

                {canStartTrial && (
                  <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/30">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h4 className="font-semibold text-white">
                          🎁 Start your {TRIAL_DAYS}-day free trial
                        </h4>
                        <p className="text-sm text-gray-400">
                          Full access to Meeting Maker (including Intent Radar).
                          Your card is charged automatically after {TRIAL_DAYS}{" "}
                          days unless you cancel.
                        </p>
                      </div>
                      <button
                        onClick={() => handleTrial()}
                        disabled={loading}
                        className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 rounded-lg text-green-400 font-semibold transition disabled:opacity-50 text-sm whitespace-nowrap"
                      >
                        Start free trial
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-1 w-fit">
                  <button
                    onClick={() => setBillingInterval("month")}
                    className={`px-4 py-1.5 rounded-lg text-sm transition ${
                      billingInterval === "month"
                        ? "bg-cyan-500 text-white"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setBillingInterval("year")}
                    className={`px-4 py-1.5 rounded-lg text-sm transition ${
                      billingInterval === "year"
                        ? "bg-cyan-500 text-white"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    Yearly
                    <span className="ml-1 text-xs text-green-400">Save 20%</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {/* Intent Radar */}
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-cyan-500/30">
                    <div>
                      <h4 className="font-semibold text-white">
                        🎯 Intent Radar
                      </h4>
                      <p className="text-sm text-gray-400">
                        Find high-intent leads from across the web. Unlimited
                        qualified leads per search, Excel/CSV export, and
                        scheduled searches.
                      </p>
                      <span className="text-xs text-cyan-400">
                        $99/mo or $950/yr
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        handleUpgrade("intentRadar", billingInterval)
                      }
                      disabled={loading}
                      className="px-4 py-2 bg-cyan-600/20 border border-cyan-500/30 hover:bg-cyan-600/30 rounded-lg text-cyan-400 font-semibold transition disabled:opacity-50 text-sm whitespace-nowrap ml-4"
                    >
                      {billingInterval === "month" ? "$99/mo" : "$950/yr"}
                    </button>
                  </div>

                  {/* Meeting Maker — stacked: header → desc → price → checkbox → button */}
                  <div className="p-4 bg-white/5 rounded-lg border border-amber-500/30">
                    <h4 className="font-semibold text-white">
                      🎯 Meeting Maker 14 days free trial
                    </h4>
                    <p className="text-sm text-gray-400">
                      The full AI sales platform — outreach, marketing, and
                      customer service agents. Includes Intent Radar.
                    </p>
                    <span className="text-xs text-amber-400">
                      {meetingMakerPriceLine}
                    </span>

                    <label className="flex items-start gap-2 mt-3 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 cursor-pointer select-none hover:bg-amber-500/10 transition">
                      <input
                        type="checkbox"
                        checked={managedCheckbox}
                        onChange={(e) =>
                          setManagedCheckbox(e.target.checked)
                        }
                        className="mt-1 w-4 h-4 accent-amber-500 flex-shrink-0"
                      />
                      <span className="text-xs text-gray-300">
                        <strong className="text-white">
                          Add managed service
                        </strong>{" "}
                        — we run the platform for you.{" "}
                        <span className="text-amber-400 font-semibold">
                          +$200/mo
                        </span>
                        {billingInterval === "year" && (
                          <span className="text-gray-400">
                            {" "}
                            (+$1,920/yr)
                          </span>
                        )}
                        <span className="block mt-1.5 text-[11px] text-gray-400 leading-relaxed">
                          Our team checks your campaigns, monitors replies,
                          tunes agent settings, and adjusts your outreach
                          strategy — typically a couple of hours of hands-on
                          work per month.
                        </span>
                      </span>
                    </label>

                    <button
                      onClick={() =>
                        handleUpgrade("meetingMaker", billingInterval)
                      }
                      disabled={loading}
                      className="mt-3 w-full px-4 py-2 bg-amber-600/20 border border-amber-500/30 hover:bg-amber-600/30 rounded-lg text-amber-400 font-semibold transition disabled:opacity-50 text-sm"
                    >
                      {billingInterval === "month"
                        ? meetingMakerMonthly
                        : meetingMakerYearly}
                    </button>
                  </div>

                  {/* Agency */}
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-purple-500/30">
                    <div>
                      <h4 className="font-semibold text-white">
                        🏢 Agency & Enterprise Edition
                      </h4>
                      <p className="text-sm text-gray-400">
                        Manage unlimited sales reps, fractional team members,
                        and client accounts at scale.
                      </p>
                      <span className="text-xs text-purple-400">
                        $799/mo or $7,670/yr
                      </span>
                    </div>
                    <button
                      onClick={() => handleUpgrade("agency", billingInterval)}
                      disabled={loading}
                      className="px-4 py-2 bg-purple-600/20 border border-purple-500/30 hover:bg-purple-600/30 rounded-lg text-purple-400 font-semibold transition disabled:opacity-50 text-sm whitespace-nowrap ml-4"
                    >
                      {billingInterval === "month" ? "$799/mo" : "$7,670/yr"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {hasValidSubscription && (
              <div className="mt-6">
                <div className="p-4 bg-white/5 rounded-lg border border-gray-700">
                  <p className="text-sm text-gray-400 mb-3">
                    You are currently on the{" "}
                    <strong className="text-white">
                      {getPlanDisplay(user.client?.plan)}
                    </strong>{" "}
                    plan.
                    {user.client?.subscriptionInterval === "year" && (
                      <span className="ml-2 text-green-400">(Yearly)</span>
                    )}
                  </p>

                  {hasManagedService && (
                    <div className="mb-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                      <p className="text-amber-400 text-sm">
                        ✓ Managed service is active — our team is running your
                        Meeting Maker platform.
                      </p>
                    </div>
                  )}

                  {user.client?.cancelAtPeriodEnd && (
                    <div className="mb-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                      <p className="text-yellow-400 text-sm">
                        ⚠️ Your subscription is set to cancel at the end of the
                        current billing period.
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handleManageSubscription}
                    disabled={loading}
                    className="w-full px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 rounded-xl text-white font-semibold transition disabled:opacity-50"
                  >
                    Manage Subscription
                  </button>
                  <p className="text-xs text-gray-400 mt-2 text-center">
                    Opens Whop&apos;s billing portal — manage payment, invoices,
                    or cancel your subscription there
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Web App Access */}
        <div className="bg-white/5 border border-cyan-500/20 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Access the Meeting Maker:
          </h2>
          <p className="text-gray-300 mb-4">
            Once you are subscribed login to the Meeting Maker using your
            credentials.
          </p>
          <a
            href="https://app.meetingmaker.tech"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-2"
          >
            Go to Web App →
          </a>
        </div>

        {/* Intent Radar Access */}
        <div className="bg-white/5 border border-purple-500/20 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Access Intent Radar:
          </h2>
          <p className="text-gray-300 mb-4">
            Once you are subscribed to Intent Radar (or Meeting Maker, which
            includes it) login to Intent Radar using your credentials.
          </p>
          <a
            href="https://intentradar.meetingmaker.tech"
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 inline-flex items-center gap-2"
          >
            Go to Intent Radar →
          </a>
        </div>

        <div className="flex gap-4 flex-wrap">
          <button
            onClick={() => setShowChangePasswordModal(true)}
            className="px-6 py-3 bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 rounded-xl hover:bg-cyan-500/30 transition"
          >
            Change Password
          </button>
          <a
            href="/forgot-password"
            className="px-6 py-3 bg-gray-500/20 border border-gray-500/30 text-gray-400 rounded-xl hover:bg-gray-500/30 transition text-center"
          >
            Forgot Password?
          </a>
          <button
            onClick={handleLogout}
            className="px-6 py-3 bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/30 transition"
          >
            Log Out
          </button>
        </div>
      </div>

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Change Password</h2>
              <button
                onClick={() => {
                  setShowChangePasswordModal(false);
                  setPasswordError("");
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                }}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full p-3 rounded-lg bg-gray-800 border border-gray-600 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  placeholder="Enter your current password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full p-3 rounded-lg bg-gray-800 border border-gray-600 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  placeholder="At least 6 characters"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full p-3 rounded-lg bg-gray-800 border border-gray-600 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  placeholder="Re-enter your new password"
                />
              </div>

              {passwordError && (
                <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-3">
                  <p className="text-red-400 text-sm">{passwordError}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleChangePassword}
                  disabled={changePasswordLoading}
                  className="flex-1 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 rounded-lg text-white font-semibold transition disabled:opacity-50"
                >
                  {changePasswordLoading ? "Changing..." : "Change Password"}
                </button>
                <button
                  onClick={() => {
                    setShowChangePasswordModal(false);
                    setPasswordError("");
                    setCurrentPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                  }}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}