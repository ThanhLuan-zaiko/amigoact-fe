import "server-only";
import { getAccessToken } from "./auth";
import { backendFetch } from "./backend";
import type { PublicProfileApi } from "./profiles";

// Read it behind a Suspense boundary, like the other lib getters.
export async function getPublicProfile(
  userId: string,
): Promise<PublicProfileApi | null> {
  const result = await backendFetch<PublicProfileApi>(
    `/users/${encodeURIComponent(userId)}`,
    { method: "GET", token: await getAccessToken() },
  );
  if (result.ok) {
    return result.data;
  }
  if (result.status === 404 || result.status === 422) {
    return null;
  }
  throw new Error(`Could not load the profile: ${result.code}`);
}
