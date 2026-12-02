import "server-only";

import { authedFetch } from "./auth";
import { translateCsvHeader } from "./platformInsights";

// Streams a backend CSV export to the browser with Vietnamese column names.
// The browser never reaches the backend: this runs on the Next.js server.
// Platform and organization exports share it; each passes its own labels.
export async function csvExport(
  request: Request,
  backendPath: string,
  allowed: readonly string[],
  fileName: string,
  labels?: Record<string, string>,
): Promise<Response> {
  const source = new URL(request.url).searchParams;
  const query = new URLSearchParams();
  for (const key of allowed) {
    const value = source.get(key)?.trim();
    if (value && value !== "all") query.set(key, value);
  }
  const result = await authedFetch<string>(
    `${backendPath}${query.size ? `?${query}` : ""}`,
    { method: "GET", raw: true },
  );
  if (!result.ok) {
    const status = [401, 403, 404].includes(result.status)
      ? result.status
      : result.status === 422
        ? 400
        : 502;
    return new Response("Không xuất được dữ liệu. Hãy thử lại.", {
      status,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const day = new Date().toISOString().slice(0, 10);
  return new Response(translateCsvHeader(result.data, labels), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
