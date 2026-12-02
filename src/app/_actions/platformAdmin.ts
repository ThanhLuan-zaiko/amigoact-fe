"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/account";
import { authedFetch } from "@/lib/auth";
import type { ApiResult } from "@/lib/backend";
import { failureState, textValue } from "@/lib/forms";
import { expiryFromChoice } from "@/lib/platformInsights";

function finish(result: ApiResult<unknown>): FormState {
  if (!result.ok) {
    return failureState(result.code, result.issues);
  }
  revalidatePath("/platform", "layout");
  return { success: "Đã cập nhật quản trị nền tảng." };
}

export async function updateVerification(
  orgId: string,
  status: "none" | "verified",
  note: string,
): Promise<FormState> {
  return finish(
    await authedFetch(`/platform/organizations/${orgId}/verification`, {
      method: "PATCH",
      body: { status, note: note || null },
    }),
  );
}

export async function suspendOrganization(
  orgId: string,
  reason: string,
): Promise<FormState> {
  return finish(
    await authedFetch(`/platform/organizations/${orgId}/suspend`, {
      body: { reason },
    }),
  );
}

export async function unsuspendOrganization(
  orgId: string,
  note: string,
): Promise<FormState> {
  return finish(
    await authedFetch(`/platform/organizations/${orgId}/unsuspend`, {
      body: { note: note || null },
    }),
  );
}

export async function hideOrganization(
  orgId: string,
  reason: string,
): Promise<FormState> {
  return finish(
    await authedFetch(`/platform/organizations/${orgId}/hide`, {
      body: { reason },
    }),
  );
}

export async function unhideOrganization(
  orgId: string,
  note: string,
): Promise<FormState> {
  return finish(
    await authedFetch(`/platform/organizations/${orgId}/unhide`, {
      body: { note: note || null },
    }),
  );
}

const ROLE_NAMES: Record<string, string> = {
  platform_admin: "quản trị viên",
  platform_moderator: "kiểm duyệt viên",
};

export async function grantPlatformAdmin(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = textValue(formData, "email");
  const role = textValue(formData, "role");
  const expiry = expiryFromChoice(textValue(formData, "expiry"), new Date());
  const result = await authedFetch("/platform/admins", {
    body: { email, role, ...(expiry ? { expires_at: expiry } : {}) },
  });
  if (!result.ok) {
    return failureState(result.code, result.issues);
  }
  revalidatePath("/platform", "layout");
  return {
    success: `Đã cấp vai trò ${ROLE_NAMES[role] ?? role} cho ${email}.`,
  };
}

export async function changePlatformRole(
  userId: string,
  role: string,
): Promise<FormState> {
  const result = await authedFetch(`/platform/admins/${userId}`, {
    method: "PATCH",
    body: { role },
  });
  if (!result.ok) {
    return failureState(result.code, result.issues);
  }
  revalidatePath("/platform", "layout");
  return { success: `Đã đổi sang ${ROLE_NAMES[role] ?? role}.` };
}

// The person reads the reason on an open platform page, and the audit log keeps it.
export async function revokePlatformAdmin(
  userId: string,
  reason: string,
): Promise<FormState> {
  const result = await authedFetch(`/platform/admins/${userId}`, {
    method: "DELETE",
    body: { reason: reason.trim() },
  });
  if (!result.ok) {
    return failureState(result.code, result.issues);
  }
  revalidatePath("/platform", "layout");
  return { success: "Đã thu hồi quyền quản trị." };
}
