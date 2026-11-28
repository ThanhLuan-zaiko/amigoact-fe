"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/account";
import { authedFetch } from "@/lib/auth";
import type { ApiResult } from "@/lib/backend";
import { failureState, textValue } from "@/lib/forms";

function finish(result: ApiResult<unknown>): FormState {
  if (!result.ok) {
    return failureState(result.code, result.issues);
  }
  revalidatePath("/platform", "layout");
  return { success: "Đã cập nhật quản trị nền tảng." };
}

export async function updateVerification(
  orgId: string,
  status: "none" | "pending" | "verified",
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

export async function grantPlatformAdmin(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  return finish(
    await authedFetch("/platform/admins", {
      body: {
        email: textValue(formData, "email"),
        role: textValue(formData, "role"),
      },
    }),
  );
}

export async function revokePlatformAdmin(userId: string): Promise<FormState> {
  const result = await authedFetch(`/platform/admins/${userId}`, {
    method: "DELETE",
  });
  if (!result.ok) {
    return failureState(result.code, result.issues);
  }
  revalidatePath("/platform/admins");
  return { success: "Đã thu hồi quyền quản trị." };
}
