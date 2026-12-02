import { csvExport } from "@/lib/platformExport";

const FILTERS = [
  "q",
  "state",
  "legal_status",
  "visibility",
  "org_type",
  "created_from",
  "created_to",
  "sort",
  "dir",
];

// The organization list as CSV, with the same filters as the page.
export function GET(request: Request): Promise<Response> {
  return csvExport(
    request,
    "/platform/organizations/export",
    FILTERS,
    "to-chuc",
  );
}
