import Link from "next/link";
import { FiExternalLink, FiUser } from "react-icons/fi";
import { mutedText } from "@/app/_components/ui";
import { formatDateTime } from "@/lib/activities";
import type { PlatformReport } from "@/lib/platformData";
import {
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_TONES,
  REPORT_TARGET_LABELS,
  reportTargetHref,
} from "@/lib/platformInsights";
import { CHIP_TONES } from "@/lib/platformView";
import { REPORT_ACTION_DONE, violationsText } from "@/lib/reportActions";
import ReportDecisions from "./ReportDecisions";

// One report in the queue: what was reported, why, by whom, and what to do.
export default function ReportRow({
  report,
  timeZone,
  permissions,
}: {
  report: PlatformReport;
  timeZone: string;
  permissions: readonly string[];
}) {
  const canManage = permissions.includes("platform.reports.manage");
  const href = reportTargetHref(report);
  return (
    <li className="flex flex-col gap-3 p-4 lg:flex-row lg:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={CHIP_TONES.slate}>
            {REPORT_TARGET_LABELS[report.target_type] ?? report.target_type}
          </span>
          <span className={CHIP_TONES.red}>
            {REPORT_REASON_LABELS[report.reason] ?? report.reason}
          </span>
          {report.status !== "open" ? (
            <span
              className={
                CHIP_TONES[REPORT_STATUS_TONES[report.status] ?? "slate"]
              }
            >
              {REPORT_STATUS_LABELS[report.status] ?? report.status}
            </span>
          ) : null}
          {report.action && REPORT_ACTION_DONE[report.action] ? (
            <span className={CHIP_TONES.amber}>
              {REPORT_ACTION_DONE[report.action]}
            </span>
          ) : null}
          {report.status === "open" && report.open_on_target > 1 ? (
            <span className={CHIP_TONES.amber}>
              {report.open_on_target} báo cáo cùng nội dung
            </span>
          ) : null}
        </div>
        {href ? (
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-900 hover:text-violet-700 dark:text-slate-100 dark:hover:text-violet-400"
          >
            {report.target_label || "Không có tiêu đề"}
            <FiExternalLink aria-hidden="true" className="shrink-0" />
          </Link>
        ) : (
          <span className="font-semibold text-slate-500 line-through dark:text-slate-400">
            {report.target_label || "Nội dung không còn"}
          </span>
        )}
        {(report.target_type === "post" || report.target_type === "comment") &&
        report.organization_name ? (
          <span className={mutedText}>
            Trong{" "}
            {report.org_id ? (
              <Link
                href={`/platform/organizations/${report.org_id}`}
                className="hover:underline"
              >
                {report.organization_name}
              </Link>
            ) : (
              report.organization_name
            )}
          </span>
        ) : null}
        {report.target_owner_id && report.target_type !== "user" ? (
          <span className={`${mutedText} flex flex-wrap items-center gap-1.5`}>
            <FiUser aria-hidden="true" className="shrink-0" />
            <Link
              href={`/platform/users/${report.target_owner_id}`}
              className="hover:underline"
            >
              {report.target_owner_name ?? "Tài khoản đã xóa"}
            </Link>
            <OwnerViolations count={report.owner_violations} />
          </span>
        ) : null}
        {report.target_type === "user" && report.target_owner_id ? (
          <span className={`${mutedText} flex items-center gap-1.5`}>
            <OwnerViolations count={report.owner_violations} />
          </span>
        ) : null}
        {report.details ? (
          <p className="whitespace-pre-line rounded-md border border-slate-200 bg-slate-50 p-2 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {report.details}
          </p>
        ) : null}
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {report.reporter_name ?? "Tài khoản đã xóa"} ·{" "}
          {formatDateTime(report.created_at, timeZone)}
          {report.handled_by_name
            ? ` · ${report.handled_by_name} xử lý ${report.handled_at ? formatDateTime(report.handled_at, timeZone) : ""}`
            : ""}
        </span>
        {report.resolution_note ? (
          <span className={mutedText}>Ghi chú: {report.resolution_note}</span>
        ) : null}
      </div>
      {canManage && report.status === "open" ? (
        <ReportDecisions report={report} permissions={permissions} />
      ) : null}
    </li>
  );
}

// The owner's earlier violations: amber once the platform has confirmed one.
function OwnerViolations({ count }: { count: number }) {
  return (
    <span className={count > 0 ? CHIP_TONES.amber : CHIP_TONES.slate}>
      {violationsText(count)}
    </span>
  );
}
