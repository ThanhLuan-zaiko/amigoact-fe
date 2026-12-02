import { Suspense } from "react";
import { FiActivity, FiFileText, FiUsers } from "react-icons/fi";
import AreaLineChart from "@/app/_components/charts/AreaLineChart";
import BarListChart from "@/app/_components/charts/BarListChart";
import EmptyState from "@/app/_components/EmptyState";
import PageLinks from "@/app/_components/organizations/PageLinks";
import { mutedText, panel } from "@/app/_components/ui";
import { fromLocalInput } from "@/lib/activities";
import { auditActionLabel, auditActionTone } from "@/lib/chartText";
import { PAGE_SIZE } from "@/lib/pagination";
import {
  getAuditLogSummary,
  getPlatformOrganization,
  listAuditLogs,
} from "@/lib/platformAdmin";
import { AUDIT_FILTERS, isDateOnly, nextDay } from "@/lib/platformView";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import AuditFilters from "../_components/AuditFilters";
import AuditLogRow from "../_components/AuditLogRow";
import { RowsSkeleton } from "../_components/Skeleton";
import StatTile from "../_components/StatTile";

const UUID = /^[0-9a-f-]{36}$/i;

function readFilters(query: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  for (const key of AUDIT_FILTERS) {
    const raw = query[key];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) continue;
    if ((key === "org_id" || key === "actor_id") && !UUID.test(value)) continue;
    if ((key === "from" || key === "to") && !isDateOnly(value)) continue;
    if (key === "result" && value !== "denied" && value !== "allowed") continue;
    params.set(key, value);
  }
  return params;
}

async function AuditSummary({ filters }: { filters: URLSearchParams }) {
  const summary = await getAuditLogSummary(30, {
    org_id: filters.get("org_id") ?? undefined,
    actor_id: filters.get("actor_id") ?? undefined,
  });
  if (!summary) return null;
  const scope =
    filters.get("org_id") || filters.get("actor_id") ? " (theo bộ lọc)" : "";
  return (
    <section className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile
          label={`Thao tác ${summary.days} ngày qua${scope}`}
          value={summary.total}
          icon={FiActivity}
          tone="violet"
        />
        <StatTile
          label="Người thực hiện"
          value={summary.actors}
          icon={FiUsers}
          tone="indigo"
        />
        <StatTile
          label="Loại thao tác"
          value={summary.action_types}
          icon={FiFileText}
          tone="sky"
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Thao tác theo loại
          </h2>
          {summary.by_action.length === 0 ? (
            <p className={mutedText}>Chưa có thao tác nào.</p>
          ) : (
            <BarListChart
              rows={summary.by_action.map((row) => ({
                key: row.action,
                label: auditActionLabel(row.action),
                hours: row.count,
                tone: auditActionTone(row.action),
              }))}
              description={`Thao tác quản trị theo loại, ${summary.days} ngày qua`}
              unit="count"
              showPercent
            />
          )}
        </div>
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Thao tác theo ngày
          </h2>
          <AreaLineChart
            points={summary.by_day.map((row) => ({
              key: row.day,
              label: row.day.slice(8, 10),
              title: `${row.day.slice(8, 10)}/${row.day.slice(5, 7)}`,
              value: row.count,
            }))}
            seriesLabel="Thao tác"
            description={`Thao tác quản trị theo ngày (giờ UTC), ${summary.days} ngày qua`}
            unit="count"
            tone="violet"
          />
          <p className={mutedText}>Các ngày được tính theo giờ UTC.</p>
        </div>
      </div>
    </section>
  );
}

async function AuditLogList({
  filters,
  page,
}: {
  filters: URLSearchParams;
  page: number;
}) {
  const timeZone = await viewerTimeZone();
  const fetchParams = new URLSearchParams();
  for (const key of ["action", "result", "org_id", "actor_id"]) {
    const value = filters.get(key);
    if (value) fetchParams.set(key, value);
  }
  // Days are picked on the viewer's clock; "to" includes its whole day.
  const from = filters.get("from");
  const to = filters.get("to");
  const since = from ? fromLocalInput(`${from}T00:00`, timeZone) : null;
  const until = to ? fromLocalInput(`${nextDay(to)}T00:00`, timeZone) : null;
  if (since) fetchParams.set("since", since);
  if (until) fetchParams.set("until", until);
  // The export takes the same filters, already turned into moments.
  const exportHref = `/platform/audit-logs/export${fetchParams.size ? `?${fetchParams}` : ""}`;
  fetchParams.set("limit", String(PAGE_SIZE));
  fetchParams.set("offset", String((page - 1) * PAGE_SIZE));
  const orgId = filters.get("org_id");
  const [logs, org] = await Promise.all([
    listAuditLogs(fetchParams),
    orgId ? getPlatformOrganization(orgId) : Promise.resolve(null),
  ]);
  const actorId = filters.get("actor_id");
  const actor = logs?.items.find((log) => log.actor_id === actorId);
  return (
    <div className="flex flex-col gap-4">
      <AuditFilters
        params={filters}
        orgName={org?.name ?? null}
        actorName={actor ? actor.actor_name || actor.actor_email : null}
        exportHref={exportHref}
      />
      {logs === null ? (
        <EmptyState
          title="Không tải được nhật ký"
          description="Hãy thử tải lại trang."
          tone="violet"
        />
      ) : logs.items.length === 0 ? (
        <EmptyState
          title={filters.size ? "Không có thao tác phù hợp" : "Chưa có nhật ký"}
          description={
            filters.size
              ? "Hãy đổi hoặc xóa bộ lọc."
              : "Các thao tác quản trị sẽ xuất hiện ở đây."
          }
        />
      ) : (
        <>
          <p className={mutedText}>
            {logs.total.toLocaleString("vi-VN")} thao tác
          </p>
          <ul
            className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
          >
            {logs.items.map((log) => (
              <AuditLogRow key={log.log_id} log={log} timeZone={timeZone} />
            ))}
          </ul>
          <PageLinks
            path={`/platform/audit-logs${filters.size ? `?${filters}` : ""}`}
            offset={(page - 1) * PAGE_SIZE}
            total={logs.total}
          />
        </>
      )}
    </div>
  );
}

async function AuditArea({ searchParams }: PageProps<"/platform/audit-logs">) {
  const query = await searchParams;
  const filters = readFilters(query);
  const page = Math.max(
    1,
    Number(typeof query.page === "string" ? query.page : "") || 1,
  );
  return (
    <div className="flex flex-col gap-4">
      <Suspense>
        <AuditSummary filters={filters} />
      </Suspense>
      <Suspense fallback={<RowsSkeleton />}>
        <AuditLogList filters={filters} page={page} />
      </Suspense>
    </div>
  );
}

export default function AuditLogsPage(
  props: PageProps<"/platform/audit-logs">,
) {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <AuditArea {...props} />
    </Suspense>
  );
}
