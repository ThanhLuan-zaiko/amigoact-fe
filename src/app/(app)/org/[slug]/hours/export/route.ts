import {
  HOURS_EXPORT_LABELS,
  hoursExportFileName,
  orgHoursExportPath,
} from "@/lib/orgExport";
import { csvExport } from "@/lib/platformExport";

// The organization's volunteer hours as CSV, for the range the page shows.
// The backend checks attendance.hours.
export async function GET(
  request: Request,
  ctx: RouteContext<"/org/[slug]/hours/export">,
): Promise<Response> {
  const { slug } = await ctx.params;
  const query = new URL(request.url).searchParams;
  return csvExport(
    request,
    orgHoursExportPath(slug),
    ["from", "to"],
    hoursExportFileName(query.get("from"), query.get("to")),
    HOURS_EXPORT_LABELS,
  );
}
