"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/account";
import { authedFetch } from "@/lib/auth";
import type { ApiResult } from "@/lib/backend";
import { failureState } from "@/lib/forms";
import { type BulkOutcome, bulkSummary, MAX_BULK } from "@/lib/platformActions";
import type { SearchResult } from "@/lib/platformData";
import type { ReportTargetType } from "@/lib/platformInsights";
import { REPORT_ACTION_DONE, type ReportAction } from "@/lib/reportActions";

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

// Closes the report, and with an action also hides, suspends, or deletes the
// reported content in the same step. An action needs a reason the owner reads.
export async function resolveReport(
  reportId: string,
  action: ReportAction | "none",
  note: string,
): Promise<FormState> {
  const result = await authedFetch(`/platform/reports/${reportId}/resolve`, {
    body: { note: note || null, action },
  });
  return done(
    result,
    action === "none"
      ? "Đã đánh dấu báo cáo là đã xử lý."
      : `${REPORT_ACTION_DONE[action]} và đóng báo cáo.`,
  );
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
  targetType: ReportTargetType,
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

export type BulkState = {
  error?: string;
  summary?: string;
  failures?: { message: string; count: number }[];
};

// One moderation action on several organizations; failures come back translated.
export async function bulkModerate(
  orgIds: string[],
  action: string,
  reason: string,
): Promise<BulkState> {
  const result = await authedFetch<{ results: BulkOutcome[] }>(
    "/platform/organizations/bulk",
    {
      body: {
        action,
        org_ids: orgIds.slice(0, MAX_BULK),
        reason: reason.trim() || null,
      },
    },
  );
  if (!result.ok) {
    const state = failureState(result.code, result.issues);
    return {
      error:
        state.error ??
        Object.values(state.fieldErrors ?? {})[0] ??
        "Không thực hiện được. Hãy thử lại.",
    };
  }
  revalidatePath("/platform", "layout");
  const summary = bulkSummary(result.data.results);
  return {
    summary: summary.text,
    failures: summary.failures.map(({ code, count }) => ({
      message: failureState(code, []).error ?? code,
      count,
    })),
  };
}
