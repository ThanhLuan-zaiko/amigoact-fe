import { Suspense } from "react";
import EmptyState from "@/app/_components/EmptyState";
import PageLinks from "@/app/_components/organizations/PageLinks";
import { mutedText, panel, tagChip } from "@/app/_components/ui";
import { formatDateTime } from "@/lib/activities";
import { listAuditLogs } from "@/lib/platformAdmin";
import { viewerTimeZone } from "@/lib/viewerTimeZone";

function text(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

async function AuditLogList({
  searchParams,
}: PageProps<"/platform/audit-logs">) {
  const query = await searchParams;
  const page = Math.max(1, Number(text(query.page)) || 1);
  const params = new URLSearchParams({
    limit: "20",
    offset: String((page - 1) * 20),
  });
  for (const key of ["action", "org_id", "actor_id"]) {
    const value = text(query[key]);
    if (value) params.set(key, value);
  }
  const [logs, timeZone] = await Promise.all([
    listAuditLogs(params),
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
                <span className={tagChip}>{log.action}</span>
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
        path={`/platform/audit-logs?${params}`}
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
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <AuditLogList {...props} />
    </Suspense>
  );
}
