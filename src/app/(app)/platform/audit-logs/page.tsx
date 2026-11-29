import { Suspense } from "react";
import { FiActivity, FiFileText, FiUsers } from "react-icons/fi";
import AreaLineChart from "@/app/_components/charts/AreaLineChart";
import BarListChart from "@/app/_components/charts/BarListChart";
import EmptyState from "@/app/_components/EmptyState";
import PageLinks from "@/app/_components/organizations/PageLinks";
import { mutedText, panel, tagChip } from "@/app/_components/ui";
import { formatDateTime } from "@/lib/activities";
import { auditActionLabel, auditActionTone } from "@/lib/chartText";
import { getAuditLogSummary, listAuditLogs } from "@/lib/platformAdmin";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import StatTile from "../_components/StatTile";

function text(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

async function AuditSummary() {
  const summary = await getAuditLogSummary();
  if (!summary) return null;
  return (
    <section className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile
          label={`Thao tác ${summary.days} ngày qua`}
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
          value={summary.by_action.length}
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
            description={`Thao tác quản trị theo ngày, ${summary.days} ngày qua`}
            unit="count"
            tone="violet"
          />
        </div>
      </div>
    </section>
  );
}

async function AuditLogList({
  searchParams,
}: PageProps<"/platform/audit-logs">) {
  const query = await searchParams;
  const page = Math.max(1, Number(text(query.page)) || 1);
  const params = new URLSearchParams();
  for (const key of ["action", "org_id", "actor_id"]) {
    const value = text(query[key]);
    if (value) params.set(key, value);
  }
  const fetchParams = new URLSearchParams(params);
  fetchParams.set("limit", "20");
  fetchParams.set("offset", String((page - 1) * 20));
  const [logs, timeZone] = await Promise.all([
    listAuditLogs(fetchParams),
    viewerTimeZone(),
  ]);
  return (
    <div className="flex flex-col gap-4">
      {logs.items.length === 0 ? (
        <EmptyState
          title="Chưa có nhật ký"
          description="Các thao tác quản trị sẽ xuất hiện ở đây."
        />
      ) : (
        <ul
          className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
        >
          {logs.items.map((log) => (
            <li key={log.log_id} className="flex flex-col gap-2 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={tagChip}>{auditActionLabel(log.action)}</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {log.actor_name || log.actor_email || "Hệ thống"}
                </span>
              </div>
              <p className={mutedText}>
                {formatDateTime(log.occurred_at, timeZone)}
                {log.organization_name ? ` · ${log.organization_name}` : ""}
                {log.ip ? ` · ${log.ip}` : ""}
              </p>
              {log.metadata ? (
                <pre className="overflow-x-auto text-xs text-slate-500 dark:text-slate-400">
                  {JSON.stringify(log.metadata, null, 2)}
                </pre>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <PageLinks
        path={`/platform/audit-logs${params.size ? `?${params}` : ""}`}
        offset={(page - 1) * 20}
        total={logs.total}
      />
    </div>
  );
}

export default function AuditLogsPage(
  props: PageProps<"/platform/audit-logs">,
) {
  return (
    <div className="flex flex-col gap-4">
      <Suspense>
        <AuditSummary />
      </Suspense>
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <AuditLogList {...props} />
      </Suspense>
    </div>
  );
}
