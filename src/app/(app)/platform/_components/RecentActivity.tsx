import Link from "next/link";
import { FiClock } from "react-icons/fi";
import { mutedText, panel, stickySide } from "@/app/_components/ui";
import { formatDateTime } from "@/lib/activities";
import { auditActionLabel, auditActionTone } from "@/lib/chartText";
import type { AuditLog } from "@/lib/platformAdmin";
import { CHIP_TONES, type ChipTone } from "@/lib/platformView";

// Chart tones that have no chip of their own read as the nearest chip color.
const CHIP_FOR: Record<string, ChipTone> = {
  teal: "green",
  rose: "red",
};

function chip(action: string): string {
  const tone = auditActionTone(action);
  return CHIP_TONES[(CHIP_FOR[tone] ?? tone) as ChipTone] ?? CHIP_TONES.slate;
}

// The newest audit rows as a timeline, for the side column of a platform page.
export default function RecentActivity({
  title = "Hoạt động gần đây",
  logs,
  timeZone,
  moreHref,
  sticky = true,
}: {
  title?: string;
  logs: AuditLog[];
  timeZone: string;
  moreHref?: string;
  sticky?: boolean;
}) {
  return (
    <aside
      className={`${panel} flex h-fit flex-col gap-3 p-4 ${sticky ? stickySide : ""}`}
    >
      <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
        <FiClock
          aria-hidden="true"
          className="text-violet-700 dark:text-violet-400"
        />
        {title}
      </h2>
      {logs.length === 0 ? (
        <p className={mutedText}>Chưa có thao tác nào.</p>
      ) : (
        <ol className="flex flex-col border-l border-slate-200 dark:border-slate-800">
          {logs.map((log) => (
            <li
              key={log.log_id}
              className="relative flex flex-col gap-1 pb-4 pl-4"
            >
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-1 h-2 w-2 rounded-full bg-violet-700 dark:bg-violet-400"
              />
              <span className={`${chip(log.action)} self-start`}>
                {auditActionLabel(log.action)}
              </span>
              <span className="text-sm text-slate-900 dark:text-slate-100">
                {log.actor_name || log.actor_email || "Hệ thống"}
                {log.organization_name ? ` · ${log.organization_name}` : ""}
                {log.target_name ? ` · ${log.target_name}` : ""}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {formatDateTime(log.occurred_at, timeZone)}
              </span>
            </li>
          ))}
        </ol>
      )}
      {moreHref ? (
        <Link
          href={moreHref}
          className="text-sm font-semibold text-violet-700 hover:underline dark:text-violet-400"
        >
          Xem toàn bộ nhật ký
        </Link>
      ) : null}
    </aside>
  );
}
