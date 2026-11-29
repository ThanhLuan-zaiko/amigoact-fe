"use server";

import { authedFetch } from "@/lib/auth";
import type { PublicProfileApi } from "@/lib/profiles";

export type ProfilePreviewResult =
  | { ok: true; profile: PublicProfileApi }
  | { ok: false };

// The quick profile behind the comment popup. Client code wraps it in attempt,
// so a dropped connection becomes a quiet failure instead of the error page.
export async function getProfilePreview(
  userId: string,
): Promise<ProfilePreviewResult> {
  const result = await authedFetch<PublicProfileApi>(
    `/users/${encodeURIComponent(userId)}`,
    { method: "GET" },
  );
  if (!result.ok) {
    return { ok: false };
  }
  return { ok: true, profile: result.data };
}
