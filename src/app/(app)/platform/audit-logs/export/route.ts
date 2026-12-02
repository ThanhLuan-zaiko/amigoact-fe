import { csvExport } from "@/lib/platformExport";

// The page turns its day filters into moments before linking here.
const FILTERS = ["action", "result", "org_id", "actor_id", "since", "until"];

// The audit log as CSV, with the same filters as the page.
export function GET(request: Request): Promise<Response> {
  return csvExport(request, "/platform/audit-logs/export", FILTERS, "nhat-ky");
}
