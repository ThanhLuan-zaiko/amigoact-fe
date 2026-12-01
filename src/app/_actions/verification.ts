"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/account";
import { authedFetch } from "@/lib/auth";
import { failureState } from "@/lib/forms";

function requestPath(slug: string): string {
  return `/organizations/${encodeURIComponent(slug)}/verification-request`;
}

// The owner asks the platform team to check the saved legal details.
export async function requestVerification(slug: string): Promise<FormState> {
  const result = await authedFetch(requestPath(slug), { method: "POST" });
  if (!result.ok) {
    return failureState(result.code, result.issues);
  }
  revalidatePath("/", "layout");
  return { success: "Đã gửi yêu cầu xác minh. Đội vận hành sẽ xem xét hồ sơ." };
}

export async function withdrawVerification(slug: string): Promise<FormState> {
  const result = await authedFetch(requestPath(slug), { method: "DELETE" });
  if (!result.ok) {
    return failureState(result.code, result.issues);
  }
  revalidatePath("/", "layout");
  return { success: "Đã rút yêu cầu xác minh." };
}
