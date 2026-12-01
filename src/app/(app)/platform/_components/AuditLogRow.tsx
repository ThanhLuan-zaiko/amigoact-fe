import Link from "next/link";
import { mutedText } from "@/app/_components/ui";
import { formatDateTime } from "@/lib/activities";
import { auditActionLabel, auditActionTone } from "@/lib/chartText";
import type { AuditLog } from "@/lib/platformAdmin";
import { auditDetails, CHIP_TONES, type ChipTone } from "@/lib/platformView";

const TONE_CHIPS: Record<string, ChipTone> = {
  green: "green",
  amber: "amber",
  sky: "sky",
  violet: "violet",
  indigo: "indigo",
  rose: "red",
};

const link =
  "font-semibold text-violet-700 hover:underline dark:text-violet-400";

// One audit entry: what happened, who did it, to whom, and the readable details.
export default function AuditLogRow({
  log,
  timeZone,
}: {
  log: AuditLog;
  timeZone: string;
}) {
  const details = auditDetails(log.metadata).filter(
    // The target line already shows the email.
    (row) => !(row.key === "email" && log.target_email),
  );
  const actor = log.actor_name || log.actor_email || "Hệ thống";
  return (
    <li className="flex flex-col gap-2 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={
            CHIP_TONES[TONE_CHIPS[auditActionTone(log.action)] ?? "slate"]
          }
        >
          {auditActionLabel(log.action)}
        </span>
        {log.actor_id ? (
          <Link
            href={`/platform/audit-logs?actor_id=${log.actor_id}`}
            className={link}
          >
            {actor}
          </Link>
        ) : (
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {actor}
          </span>
        )}
        {log.target_name || log.target_email ? (
          <span className="text-sm text-slate-700 dark:text-slate-300">
            → {log.target_name ?? ""}
            {log.target_email ? ` (${log.target_email})` : ""}
          </span>
        ) : null}
      </div>
      <p className={mutedText}>
        {formatDateTime(log.occurred_at, timeZone)}
        {log.org_id && log.organization_name ? (
          <>
            {" · "}
            <Link
              href={`/platform/organizations/${log.org_id}`}
              className={link}
            >
              {log.organization_name}
            </Link>
          </>
        ) : null}
        {log.ip ? ` · ${log.ip}` : ""}
      </p>
      {details.length > 0 ? (
        <dl className="grid gap-x-3 gap-y-1 text-sm sm:grid-cols-[8rem_1fr]">
          {details.map((row) => (
            <div key={row.key} className="contents">
              <dt className="text-slate-500 dark:text-slate-400">
                {row.label}
              </dt>
              <dd className="whitespace-pre-line break-words text-slate-800 dark:text-slate-200">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </li>
  );
}
