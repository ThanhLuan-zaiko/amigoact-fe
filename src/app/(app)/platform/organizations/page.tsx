import { Suspense } from "react";
import EmptyState from "@/app/_components/EmptyState";
import PageLinks from "@/app/_components/organizations/PageLinks";
import { mutedText } from "@/app/_components/ui";
import { BULK_ACTIONS } from "@/lib/platformActions";
import {
  getPlatformAccess,
  listPlatformOrganizations,
} from "@/lib/platformAdmin";
import { formatCount, pageSize, sortParam } from "@/lib/platformInsights";
import { isDateOnly } from "@/lib/platformView";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import BulkActions from "../_components/BulkActions";
import OrganizationQuickFilters from "../_components/OrganizationQuickFilters";
import OrgFilterForm from "../_components/OrgFilterForm";
import OrgTable from "../_components/OrgTable";
import { RowsSkeleton } from "../_components/Skeleton";

const SORTS = [
  "created_at",
  "name",
  "member_count",
  "activity_count",
  "verified_at",
];

function text(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

async function OrganizationList({
  searchParams,
}: PageProps<"/platform/organizations">) {
  const query = await searchParams;
  const params = new URLSearchParams();
  for (const key of ["q", "state", "legal_status", "visibility", "org_type"]) {
    const value = text(query[key]);
    if (value && value !== "all") params.set(key, value);
  }
  for (const key of ["created_from", "created_to"]) {
    const value = text(query[key]);
    if (isDateOnly(value)) params.set(key, value);
  }
  const sort = {
    sort: sortParam(text(query.sort), SORTS, "created_at"),
    dir: text(query.dir) === "asc" ? ("asc" as const) : ("desc" as const),
  };
  if (text(query.sort)) {
    params.set("sort", sort.sort);
    params.set("dir", sort.dir);
  }
  const size = pageSize(text(query.size));
  if (size !== 20) params.set("size", String(size));
  const page = Math.max(1, Number(text(query.page)) || 1);

  const fetchParams = new URLSearchParams(params);
  fetchParams.delete("size");
  fetchParams.set("limit", String(size));
  fetchParams.set("offset", String((page - 1) * size));
  const [result, timeZone, access] = await Promise.all([
    listPlatformOrganizations(fetchParams),
    viewerTimeZone(),
    getPlatformAccess(),
  ]);
  const permissions = access?.permissions ?? [];
  const selectable = BULK_ACTIONS.some((item) =>
    permissions.includes(item.permission),
  );
  // The detail page links back to this exact list, page included.
  const from = new URLSearchParams(params);
  if (page > 1) from.set("page", String(page));

  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={null}>
        <OrganizationQuickFilters current={params} />
      </Suspense>
      <OrgFilterForm params={params} />
      {result === null ? (
        <EmptyState
          title="Không tải được danh sách tổ chức"
          description="Hãy thử tải lại trang."
          tone="violet"
        />
      ) : result.items.length === 0 ? (
        <EmptyState
          title="Không có tổ chức phù hợp"
          description="Hãy đổi bộ lọc hoặc từ khóa."
        />
      ) : (
        <>
          <p className={mutedText}>
            Hiển thị {formatCount((page - 1) * size + 1)}–
            {formatCount((page - 1) * size + result.items.length)} trên{" "}
            {formatCount(result.total)} tổ chức
          </p>
          {selectable ? <BulkActions permissions={permissions} /> : null}
          <OrgTable
            selectable={selectable}
            items={result.items}
            sort={sort}
            params={params}
            from={from}
            timeZone={timeZone}
          />
          <PageLinks
            path={`/platform/organizations${params.size ? `?${params}` : ""}`}
            offset={(page - 1) * size}
            total={result.total}
            size={size}
          />
        </>
      )}
    </div>
  );
}

export default function PlatformOrganizationsPage(
  props: PageProps<"/platform/organizations">,
) {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <OrganizationList {...props} />
    </Suspense>
  );
}
