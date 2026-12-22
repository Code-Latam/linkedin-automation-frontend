// lib/admin-api.ts

import type { LinkedInMessaging } from '@/types/webinar';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const adminApiClient = axios.create({
  baseURL: `${API_BASE_URL}/admin`,
});

// Request interceptor to add API key
adminApiClient.interceptors.request.use((config) => {
  const apiKey = localStorage.getItem('admin_api_key');
  if (apiKey) {
    config.headers['X-Admin-API-Key'] = apiKey;
  }
  return config;
});

// Response interceptor to handle 401
adminApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear invalid key and redirect to key entry
      localStorage.removeItem('admin_api_key');
      window.location.href = '/admin/setup';
    }
    return Promise.reject(error);
  }
);

// API endpoint functions
export const adminApi = {
  // ============================================
  // CLIENTS
  // ============================================
  
  /**
   * Get overview of all clients with health metrics
   */
  getClientsOverview: () => adminApiClient.get('/clients/overview'),
  
  /**
   * Get detailed health metrics for a specific client
   */
  getClientHealth: (clientId: string) => adminApiClient.get(`/clients/${clientId}/health`),
  
  /**
   * Get complete detailed view for a single client
   */
  getClientDetails: (clientId: string) => adminApiClient.get(`/clients/${clientId}/details`),
  
  // ============================================
  // COMMISSION MANAGEMENT
  // ============================================
  
  /**
   * Migrate a client from subscription to commission model
   */
  migrateToCommission: (data: { clientId: string; fixedSuccessFee: number; billingPreference: string }) =>
    adminApiClient.post('/clients/migrate-to-commission', data),
  
  /**
   * Get commission settings for a specific client
   */
  getCommissionSettings: (clientId: string) =>
    adminApiClient.get('/clients/commission-settings', { params: { clientId } }),
  
  /**
   * Update commission settings (fee/preference) for a client
   */
  updateCommissionSettings: (data: { clientId: string; fixedSuccessFee?: number; billingPreference?: string }) =>
    adminApiClient.put('/clients/commission-settings', data),
  
  /**
   * Revert a client from commission model back to subscription
   */
  revertToSubscription: (data: { clientId: string; voidPendingCommissions?: boolean; reason?: string }) =>
    adminApiClient.post('/clients/revert-to-subscription', data),
  
  /**
   * Get information about what would happen if client is reverted
   * Shows pending commissions and summary
   */
  getRevertInfo: (clientId: string) =>
    adminApiClient.get(`/clients/${clientId}/revert-info`),
  
  /**
   * Get overview of all commissions across all clients
   */
  getCommissionsOverview: (params?: { status?: string; limit?: number; offset?: number }) =>
    adminApiClient.get('/commissions/overview', { params }),
  
  /**
   * Get a single commission by ID
   */
  getCommissionById: (commissionId: string) =>
    adminApiClient.get(`/commissions/${commissionId}`),
  
  /**
   * Update commission status (mark as paid, void, etc.)
   */
  updateCommissionStatus: (commissionId: string, data: { status: string; transactionId?: string; paymentMethod?: string; notes?: string }) =>
    adminApiClient.put(`/commissions/${commissionId}/status`, data),
  
  /**
   * Get all commissions for a specific client
   */
  getClientCommissions: (clientId: string, params?: { status?: string; limit?: number; offset?: number }) =>
    adminApiClient.get(`/commissions/client/${clientId}`, { params }),
  
  // ============================================
  // AGENTS
  // ============================================
  
  /**
   * Performance metrics for all agents across clients
   */
  getAgentsPerformance: () => adminApiClient.get('/agents/performance'),
  
  /**
   * Distribution of agent roles across all clients
   */
  getAgentRolesDistribution: () => adminApiClient.get('/agents/roles/distribution'),
  
  // ============================================
  // PIPELINE / CONVERSATIONS
  // ============================================
  
  /**
   * Overall pipeline metrics across all clients
   */
  getPipelineOverview: (clientId?: string) => adminApiClient.get('/pipeline/overview', { params: { clientId } }),
  
  /**
   * Find threads that need attention (stuck/inactive)
   */
  getStuckThreads: (clientId?: string, daysInactive?: number) => 
    adminApiClient.get('/pipeline/threads/stuck', { params: { clientId, daysInactive } }),
  
  // ============================================
  // SYSTEM HEALTH & ERRORS
  // ============================================
  
  /**
   * Overall system health metrics
   */
  getSystemHealth: () => adminApiClient.get('/system/health'),
  
  /**
   * Detailed error log with filtering
   */
  getSystemErrors: (params?: { limit?: number; clientId?: string; agentId?: string; from?: string; to?: string }) =>
    adminApiClient.get('/system/errors', { params }),
  
  // ============================================
  // INBOUND INVITATIONS
  // ============================================
  
  /**
   * Performance metrics for inbound invitation handling
   */
  getInboundMetrics: (clientId?: string, days?: number) => 
    adminApiClient.get('/inbound/metrics', { params: { clientId, days } }),
  
  // ============================================
  // TRENDS / TIME-SERIES
  // ============================================
  
  /**
   * Time-series data for charts
   */
  getTrendsOverview: (clientId?: string, days?: number) => 
    adminApiClient.get('/trends/overview', { params: { clientId, days } }),
  
  // ============================================
  // ALERTS
  // ============================================
  
  /**
   * Get active alerts that need attention
   */
  getActiveAlerts: () => adminApiClient.get('/alerts/active'),
  
  // ============================================
  // API KEY
  // ============================================
  
  /**
   * Check if current API key is valid
   */
  checkApiKeyStatus: () => adminApiClient.get('/api-key/status'),

  getCommissionsList: (params?: {
    status?: string;
    clientId?: string;
    from?: string;
    to?: string;
    limit?: number;
    offset?: number
  }) => adminApiClient.get('/commissions', { params }),

  // ============================================
  // WEBINARS
  // ============================================
  getWebinarEvents: () => adminApiClient.get('/webinars'),
  getWebinarEvent: (id: string) => adminApiClient.get(`/webinars/${id}`),
  createWebinarEvent: (data: Record<string, unknown>) => adminApiClient.post('/webinars', data),
  updateWebinarEvent: (id: string, data: Record<string, unknown>) => adminApiClient.put(`/webinars/${id}`, data),
  deleteWebinarEvent: (id: string) => adminApiClient.delete(`/webinars/${id}`),
  getWebinarRegistrations: (id: string) => adminApiClient.get(`/webinars/${id}/registrations`),
  updateWebinarRegistration: (eventId: string, registrationId: string, data: Record<string, unknown>) =>
    adminApiClient.patch(`/webinars/${eventId}/registrations/${registrationId}`, data),

  // ============================================
  // WEBINARS — LinkedIn messaging (ADDED)
  // ============================================

  /**
   * Get LinkedIn messaging config for an event + totals + template limits.
   * Returns { eventId, title, startsAt, timezone, messaging, totals, limits }.
   */
  getWebinarLinkedInMessaging: (eventId: string) =>
    adminApiClient.get(`/webinars/${eventId}/linkedin-messages`),

  /**
   * Full replace of the LinkedIn messaging config.
   * Server preserves requestedAt/sentAt/stats — safe to send the whole object back.
   */
  updateWebinarLinkedInMessaging: (eventId: string, messaging: LinkedInMessaging) =>
  adminApiClient.put(`/webinars/${eventId}/linkedin-messages`, messaging),

  /**
   * Request that the worker send the broadcast on its next tick (~60s).
   * 400 if template is empty or broadcast was already sent.
   */
  sendWebinarLinkedInBroadcast: (eventId: string) =>
    adminApiClient.post(`/webinars/${eventId}/linkedin-messages/broadcast/send`),

  /**
   * Clear broadcast sentAt/requestedAt/stats AND per-registrant sent markers.
   * Use for testing or legitimate re-sends.
   */
  resetWebinarLinkedInBroadcast: (eventId: string) =>
    adminApiClient.post(`/webinars/${eventId}/linkedin-messages/broadcast/reset`),

  // WEBINARS — ad-hoc "Send Message" to registrants (email + LinkedIn)
  /**
   * Send an admin-composed message to all registrants of one webinar.
   * Runs synchronously; returns { recipients, email, linkedin, errors }.
   * 400 already_sent if a message was already sent — pass force: true to resend.
   */
  sendWebinarMessage: (
    eventId: string,
    data: { subject: string; message: string; force?: boolean }
  ) => adminApiClient.post(`/webinars/${eventId}/send-message`, data),

  /** Current ad-hoc broadcast state + per-registrant delivery markers. */
  getWebinarSendMessageStatus: (eventId: string) =>
    adminApiClient.get(`/webinars/${eventId}/send-message/status`),

  // ============================================
  // WEBINAR GLOBAL SETTINGS
  // ============================================

  getWebinarEmailSignature: () =>
    adminApiClient.get('/webinars/settings/signature'),

  updateWebinarEmailSignature: (signature: string) =>
    adminApiClient.put('/webinars/settings/signature', { signature }),

  // ============================================
  // EMAIL ENRICHMENT
  // ============================================

  /**
   * Current email-enrichment run status + last completed run.
   */
  getEmailEnrichmentStatus: () => adminApiClient.get('/email-enrichment/status'),

  /**
   * Aggregated daily + per-client email enrichment totals.
   */
  getEmailEnrichmentOverview: (params?: { days?: number }) =>
    adminApiClient.get('/email-enrichment/overview', { params }),

  /**
   * Trigger a manual email-enrichment run now (409 if already running).
   */
  runEmailEnrichment: () => adminApiClient.post('/email-enrichment/run'),

  // ============================================
  // HAIKU (weekly sales haiku subscribers)
  // ============================================

  /**
   * Subscriber counts + latest sent haiku timestamp.
   */
  getHaikuStats: () => adminApiClient.get('/haiku/stats'),

  /**
   * Paginated haiku subscribers with search + status filter.
   */
  getHaikuSubscribers: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    adminApiClient.get('/haiku/subscribers', { params }),

  /**
   * Set a subscriber's status ('active' or 'unsubscribed').
   */
  updateHaikuSubscriber: (id: string, status: 'active' | 'unsubscribed') =>
    adminApiClient.patch(`/haiku/subscribers/${id}`, { status }),

  /**
   * Permanently remove a subscriber.
   */
  deleteHaikuSubscriber: (id: string) => adminApiClient.delete(`/haiku/subscribers/${id}`),

  // ============================================
  // REVIEWS (website reviews moderation)
  // ============================================

  /**
   * List reviews, optionally filtered by status ('pending' | 'approved' | 'rejected').
   */
  getReviews: (params?: { status?: string }) => adminApiClient.get('/reviews', { params }),

  /**
   * Moderate a review: approve, reject, or return to pending.
   */
  updateReview: (id: string, status: 'pending' | 'approved' | 'rejected') =>
    adminApiClient.patch(`/reviews/${id}`, { status }),

  /**
   * Permanently remove a review.
   */
  deleteReview: (id: string) => adminApiClient.delete(`/reviews/${id}`),
};