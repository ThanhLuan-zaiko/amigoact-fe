import "server-only";

import { authedFetch } from "./auth";

export type PlatformAccess = {
  permissions: string[];
  roles: string[];
  bootstrap: boolean;
};

export type PlatformStats = {
  organizations_total: number;
  organizations_active: number;
  organizations_suspended: number;
  organizations_deleted: number;
  verification_pending: number;
  organizations_verified: number;
  organizations_hidden: number;
  users_total: number;
  activities_total: number;
  posts_total: number;
};

export type PlatformOrganization = {
  id: string;
  name: string;
  slug: string;
  org_type: string;
  status: string;
  legal_status: string;
  listed_publicly: boolean;
  platform_hidden: boolean;
  owner_id: string;
  owner_name: string;
  owner_email: string;
  member_count: number;
  activity_count: number;
  created_at: string;
  verified_at: string | null;
  deleted_at: string | null;
  description?: string | null;
  join_policy?: string;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  address?: string | null;
  city?: string | null;
  legal_name?: string | null;
  tax_code?: string | null;
  license_number?: string | null;
  legal_rep_name?: string | null;
  legal_rep_position?: string | null;
  verified_by?: string | null;
  open_activity_count?: number;
  volunteer_hours?: number;
};

export type OrganizationPage = {
  items: PlatformOrganization[];
  next_offset: number | null;
  total: number;
};

export type PlatformAdmin = {
  user_id: string;
  email: string;
  full_name: string;
  roles: string[];
  bootstrap: boolean;
  granted_at: string | null;
  expires_at: string | null;
};

export type AuditLog = {
  log_id: string;
  occurred_at: string;
  actor_name: string | null;
  actor_email: string | null;
  organization_name: string | null;
  organization_slug: string | null;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  result: string;
  ip: string | null;
  metadata: Record<string, unknown> | null;
};

export type AuditPage = {
  items: AuditLog[];
  next_offset: number | null;
  total: number;
};

export async function getPlatformAccess(): Promise<PlatformAccess | null> {
  const result = await authedFetch<PlatformAccess>("/platform/access", {
    method: "GET",
  });
  return result.ok && result.data.permissions.length > 0 ? result.data : null;
}

export async function getPlatformStats(): Promise<PlatformStats | null> {
  const result = await authedFetch<PlatformStats>("/platform/stats", {
    method: "GET",
  });
  return result.ok ? result.data : null;
}

export async function listPlatformOrganizations(
  query: URLSearchParams,
): Promise<OrganizationPage> {
  const result = await authedFetch<OrganizationPage>(
    `/platform/organizations?${query}`,
    { method: "GET" },
  );
  return result.ok ? result.data : { items: [], next_offset: null, total: 0 };
}

export async function getPlatformOrganization(
  id: string,
): Promise<PlatformOrganization | null> {
  const result = await authedFetch<PlatformOrganization>(
    `/platform/organizations/${encodeURIComponent(id)}`,
    { method: "GET" },
  );
  return result.ok ? result.data : null;
}

export async function listPlatformAdmins(): Promise<PlatformAdmin[]> {
  const result = await authedFetch<PlatformAdmin[]>("/platform/admins", {
    method: "GET",
  });
  return result.ok ? result.data : [];
}

export async function listAuditLogs(
  query: URLSearchParams,
): Promise<AuditPage> {
  const result = await authedFetch<AuditPage>(`/platform/audit-logs?${query}`, {
    method: "GET",
  });
  return result.ok ? result.data : { items: [], next_offset: null, total: 0 };
}

export type AuditLogSummary = {
  days: number;
  total: number;
  actors: number;
  by_action: { action: string; count: number }[];
  by_day: { day: string; count: number }[];
};

export async function getAuditLogSummary(
  days = 30,
): Promise<AuditLogSummary | null> {
  const result = await authedFetch<AuditLogSummary>(
    `/platform/audit-logs/summary?days=${days}`,
    { method: "GET" },
  );
  return result.ok ? result.data : null;
}
