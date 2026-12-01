import { internalKeyHeaders } from "./internalKey";

type ActivityLocation = { organization_slug?: unknown };

// Used by proxy.ts for old /activities/<id> links. Any failure means no redirect;
// the request then reaches the normal 404 page.
export async function activitySlug(
  id: string,
  accessToken: string | undefined,
): Promise<string | null> {
  try {
    const headers: Record<string, string> = { ...internalKeyHeaders() };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
    const response = await fetch(
      `${process.env.BACKEND_URL}/activities/${encodeURIComponent(id)}`,
      { headers, cache: "no-store" },
    );
    if (!response.ok) {
      return null;
    }
    const body = (await response.json()) as ActivityLocation;
    return typeof body.organization_slug === "string" &&
      body.organization_slug.length > 0
      ? body.organization_slug
      : null;
  } catch {
    return null;
  }
}
