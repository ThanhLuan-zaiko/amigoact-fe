import "server-only";

import { authedFetch } from "./auth";
import type { AuditPage } from "./platformAdmin";

// Reads for the platform pages beyond organization moderation. Each returns
// null when the backend refuses or is unreachable, so the page can say so.

export type TrendMetric = { current: number; previous: number };

export type PlatformTrends = {
  days: number;
  users: TrendMetric;
  organizations: TrendMetric;
  activities: TrendMetric;
  by_day: {
    day: string;
    users: number;
    organizations: number;
    activities: number;
  }[];
  oldest_pending_at: string | null;
};

export type PlatformUser = {
  id: string;
  email: string;
  full_name: string;
  status: string;
  account_type: string;
  email_verified: boolean;
  created_at: string;
  last_login_at: string | null;
  organization_count: number;
  platform_roles: string[];
};

export type PlatformUserPage = {
  items: PlatformUser[];
  next_offset: number | null;
  total: number;
};

export type PlatformUserDetail = PlatformUser & {
  phone: string | null;
  profile_visibility: string;
  last_seen_at: string | null;
  active_sessions: number;
  reports_filed: number;
  memberships: {
    org_id: string;
    name: string;
    slug: string;
    org_status: string;
    member_status: string | null;
    is_owner: boolean;
    joined_at: string | null;
  }[];
};

export type PlatformReport = {
  id: string;
  target_type: string;
  target_id: string;
  target_label: string | null;
  target_available: boolean;
  context_id: string | null;
  org_id: string | null;
  organization_name: string | null;
  organization_slug: string | null;
  reason: string;
  details: string | null;
  status: string;
  reporter_id: string | null;
  reporter_name: string | null;
  created_at: string;
  handled_by_name: string | null;
  handled_at: string | null;
  resolution_note: string | null;
  // What the platform did to the content when it resolved the report.
  action: string | null;
  open_on_target: number;
  // Whose content it is, and how many of their contents were found in breach.
  target_owner_id: string | null;
  target_owner_name: string | null;
  owner_violations: number;
};

export type PlatformReportPage = {
  items: PlatformReport[];
  next_offset: number | null;
  total: number;
};

export type SystemHealth = {
  database_ok: boolean;
  database_latency_ms: number;
  database_size_bytes: number;
  database_version: string;
  sessions_last_24h: number;
  realtime_sockets: number;
  realtime_people: number;
  realtime_topics: number;
  smtp_configured: boolean;
  app_version: string;
  python_version: string;
  started_at: string;
  server_time: string;
};

export type SearchResult = {
  organizations: {
    id: string;
    name: string;
    slug: string;
    state: string;
    legal_status: string;
  }[];
  users: { id: string; full_name: string; email: string; status: string }[];
};

async function read<T>(path: string): Promise<T | null> {
  const result = await authedFetch<T>(path, { method: "GET" });
  return result.ok ? result.data : null;
}

export function getPlatformTrends(
  days: number,
): Promise<PlatformTrends | null> {
  return read(`/platform/stats/trends?days=${days}`);
}

export function listPlatformUsers(
  query: URLSearchParams,
): Promise<PlatformUserPage | null> {
  return read(`/platform/users?${query}`);
}

export function getPlatformUser(
  id: string,
): Promise<PlatformUserDetail | null> {
  return read(`/platform/users/${encodeURIComponent(id)}`);
}

export function listPlatformReports(
  query: URLSearchParams,
): Promise<PlatformReportPage | null> {
  return read(`/platform/reports?${query}`);
}

export function getSystemHealth(): Promise<SystemHealth | null> {
  return read("/platform/system");
}

export function recentAuditLogs(
  limit: number,
  orgId?: string,
): Promise<AuditPage | null> {
  const query = new URLSearchParams({ limit: String(limit) });
  if (orgId) query.set("org_id", orgId);
  return read(`/platform/audit-logs?${query}`);
}
