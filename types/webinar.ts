export type WebinarStatus = "draft" | "open" | "completed" | "cancelled";

// ── LinkedIn messaging types (added) ────────────────────────────
export interface LinkedInReminderStats {
  sent: number;
  failed: number;
  skipped: number;
}

export interface LinkedInReminder {
  key: string;
  minutesBefore: number;
  template: string;
  enabled: boolean;
  excludedRegistrationIds: string[];
  stats: LinkedInReminderStats;
}

export interface LinkedInBroadcast {
  enabled: boolean;
  template: string;
  requestedAt: string | null;
  sentAt: string | null;
  excludedRegistrationIds: string[];
  stats: LinkedInReminderStats;
}

export interface LinkedInMessaging {
  dryRun: boolean;
  broadcast: LinkedInBroadcast;
  reminders: LinkedInReminder[];
}

// Shape returned by GET /admin/webinars/:id/linkedin-messages
export interface LinkedInMessagingResponse {
  eventId: string;
  title: string;
  startsAt: string;
  timezone: string;
  messaging: LinkedInMessaging;
  totals: { registered: number; withLinkedInUrl: number };
  limits: { maxTemplateChars: number };
}

// Per-registrant delivery tracking (populated by the LinkedIn worker)
export interface LinkedInDelivery {
  providerId?: string;
  resolvedAt?: string | null;
  resolutionError?: string;
  broadcastSentAt?: string | null;
  broadcastError?: string;
  remindersSent?: string[];
  reminderErrors?: Record<string, string>;
  exclusions?: string[];
  lastAttemptAt?: string | null;
  retryCount?: number;
  adHocSentAt?: string | null;
  adHocError?: string;
}

export interface WebinarEvent {
  _id: string;
  title: string;
  slug: string;
  description: string;
  location: string;
  meetingLink: string;
  recordingLink: string;
  startsAt: string;
  endsAt: string | null;
  timezone: string;
  status: WebinarStatus;
  capacity: number | null;
  remindersSent: string[];
  registeredCount?: number;
  withLinkedInCount?: number;
  createdAt: string;
  updatedAt: string;
  // Recurring series (anchor = repeatsWeekly, generated occurrence = seriesOf).
  repeatsWeekly?: boolean;
  recurrenceIntervalWeeks?: number; // 1 = weekly, 2 = every 2 weeks, 3, 4
  recurrenceEndsAt?: string | null;
  maxOccurrences?: number | null;
  lastGeneratedStartsAt?: string | null;
  seriesOf?: string | null;
  occurrenceIndex?: number | null;
  // Computed by GET /admin/webinars — next upcoming occurrence of the series.
  nextOccurrenceAt?: string | null;
  // LinkedIn DM config (added) — undefined on old events until configured.
  linkedInMessaging?: LinkedInMessaging;
}

export interface WebinarRegistration {
  _id: string;
  eventId: string;
  fullName: string;
  email: string;
  company: string;
  jobTitle: string;
  linkedInUrl: string;
  status: "registered" | "cancelled";
  attended: boolean;
  createdAt: string;
  updatedAt: string;
  // Per-registrant LinkedIn delivery tracking (added)
  linkedInDelivery?: LinkedInDelivery;
  // Ad-hoc manual broadcast ("Send Message") delivery tracking (added)
  adHocEmailSentAt?: string | null;
  adHocEmailError?: string;
}

// Result of POST /admin/webinars/:id/send-message
export interface SendMessageResult {
  ok: boolean;
  recipients: number;
  email: { sent: number; failed: number };
  linkedin: { sent: number; failed: number; skipped: number };
  errors: { name: string; channel: string; error: string }[];
}

// Public view returned by GET /webinars/:slug
export interface PublicWebinarEvent {
  id: string;
  title: string;
  slug: string;
  description: string;
  location: string;
  startsAt: string;
  endsAt: string | null;
  timezone: string;
  status: WebinarStatus;
  capacity: number | null;
  registeredCount: number;
  isFull: boolean;
  meetingLink?: string;
  recordingLink?: string;
}