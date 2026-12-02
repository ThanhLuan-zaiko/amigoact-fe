"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/account";
import { authedFetch } from "@/lib/auth";
import type { ApiResult } from "@/lib/backend";
import { failureState } from "@/lib/forms";
import type { SearchResult } from "@/lib/platformData";

// Server Actions for accounts, reports, and quick search on the platform pages.

function done(result: ApiResult<unknown>, success: string): FormState {
  if (!result.ok) {
    return failureState(result.code, result.issues);
  }
  revalidatePath("/platform", "layout");
  return { success };
}

export async function suspendUser(
  userId: string,
  reason: string,
): Promise<FormState> {
  const result = await authedFetch(`/platform/users/${userId}/suspend`, {
    body: { reason },
  });
  return done(result, "Đã khóa tài khoản.");
}

export async function unsuspendUser(
  userId: string,
  note: string,
): Promise<FormState> {
  const result = await authedFetch(`/platform/users/${userId}/unsuspend`, {
    body: { note: note || null },
  });
  return done(result, "Đã mở khóa tài khoản.");
}

export async function resolveReport(
  reportId: string,
  note: string,
): Promise<FormState> {
  const result = await authedFetch(`/platform/reports/${reportId}/resolve`, {
    body: { note: note || null },
  });
  return done(result, "Đã đánh dấu báo cáo là đã xử lý.");
}

export async function dismissReport(
  reportId: string,
  note: string,
): Promise<FormState> {
  const result = await authedFetch(`/platform/reports/${reportId}/dismiss`, {
    body: { note: note || null },
  });
  return done(result, "Đã bỏ qua báo cáo.");
}

// Anyone signed in may report an organization or a post.
export async function fileReport(
  targetType: "organization" | "post",
  targetId: string,
  reason: string,
  details: string,
): Promise<FormState> {
  const result = await authedFetch("/reports", {
    body: {
      target_type: targetType,
      target_id: targetId,
      reason,
      details: details.trim() || null,
    },
  });
  if (!result.ok) {
    return failureState(result.code, result.issues);
  }
  return {
    success: "Cảm ơn bạn. Đội vận hành sẽ xem xét báo cáo này.",
  };
}

export async function searchPlatform(query: string): Promise<SearchResult> {
  const text = query.trim();
  if (text.length < 1) return { organizations: [], users: [] };
  const result = await authedFetch<SearchResult>(
    `/platform/search?q=${encodeURIComponent(text.slice(0, 100))}`,
    { method: "GET" },
  );
  return result.ok ? result.data : { organizations: [], users: [] };
}
