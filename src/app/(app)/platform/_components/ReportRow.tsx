import Link from "next/link";
import { FiCheck, FiExternalLink, FiX } from "react-icons/fi";
import { dismissReport, resolveReport } from "@/app/_actions/platformExtra";
import { mutedText } from "@/app/_components/ui";
import { formatDateTime } from "@/lib/activities";
import type { PlatformReport } from "@/lib/platformData";
import {
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_TONES,
  REPORT_TARGET_LABELS,
} from "@/lib/platformInsights";
import { CHIP_TONES } from "@/lib/platformView";
import ModerationAction from "./ModerationAction";

function targetHref(report: PlatformReport): string | null {
  if (!report.target_available) return null;
  if (report.target_type === "organization")
    return `/platform/organizations/${report.target_id}`;
  return report.organization_slug
    ? `/org/${report.organization_slug}/posts/${report.target_id}`
    : null;
}

// One report in the queue: what was reported, why, by whom, and what to do.
export default function ReportRow({
  report,
  timeZone,
  canManage,
}: {
  report: PlatformReport;
  timeZone: string;
  canManage: boolean;
}) {
  const href = targetHref(report);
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
        {report.target_type === "post" && report.organization_name ? (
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
        <div className="flex flex-wrap gap-2 lg:flex-col">
          <ModerationAction
            label="Đã xử lý"
            icon={<FiCheck />}
            title="Đánh dấu đã xử lý"
            confirmLabel="Xác nhận"
            textLabel="Ghi chú"
            action={resolveReport.bind(null, report.id)}
          >
            Dùng khi đã ẩn, đình chỉ hoặc liên hệ chủ tổ chức. Mọi báo cáo đang
            mở về cùng nội dung sẽ đóng theo.
          </ModerationAction>
          <ModerationAction
            label="Bỏ qua"
            icon={<FiX />}
            title="Bỏ qua báo cáo"
            confirmLabel="Bỏ qua"
            textLabel="Ghi chú"
            action={dismissReport.bind(null, report.id)}
          >
            Dùng khi nội dung không vi phạm. Mọi báo cáo đang mở về cùng nội
            dung sẽ đóng theo.
          </ModerationAction>
        </div>
      ) : null}
    </li>
  );
}
