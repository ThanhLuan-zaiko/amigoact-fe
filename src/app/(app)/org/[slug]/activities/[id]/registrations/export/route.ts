import {
  REGISTRATION_EXPORT_LABELS,
  registrationsExportPath,
} from "@/lib/orgExport";
import { csvExport } from "@/lib/platformExport";

// Every registration of the activity as CSV. The backend checks
// activities.registrations.
export async function GET(
  request: Request,
  ctx: RouteContext<"/org/[slug]/activities/[id]/registrations/export">,
): Promise<Response> {
  const { id } = await ctx.params;
  return csvExport(
    request,
    registrationsExportPath(id),
    [],
    "nguoi-dang-ky",
    REGISTRATION_EXPORT_LABELS,
  );
}
