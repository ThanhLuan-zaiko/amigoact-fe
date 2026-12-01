import Link from "next/link";
import { BsQrCode } from "react-icons/bs";
import { FiClock } from "react-icons/fi";
import { formatDateTimeZoned } from "@/lib/activities";
import { activityHref } from "@/lib/activityRoutes";
import { getSessions } from "@/lib/attendanceApi";
import IconStat from "../IconStat";
import { primaryButton } from "../ui";

// The manager's way back to the check-in desk: when a session is open, the
// activity page carries this panel so the QR is two taps away instead of a
// hunt through the management icons. Read behind its own Suspense boundary,
// because it uses the session.
export default async function AttendanceShortcut({
  activityId,
  organizationSlug,
  timeZone,
}: {
  activityId: string;
  organizationSlug: string;
  timeZone: string;
}) {
  const sessions = await getSessions(activityId);
  const open = (sessions ?? []).filter((session) => session.is_open);
  if (open.length === 0) {
    return null;
  }
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-teal-700 bg-teal-50 p-4 sm:p-6 dark:border-teal-400 dark:bg-teal-950/40">
      <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
        <BsQrCode
          aria-hidden="true"
          className="text-teal-700 dark:text-teal-400"
        />
        Điểm danh đang mở
      </h2>
      <div className="flex flex-col gap-2">
        {open.map((session) => (
          <div
            key={session.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-1"
          >
            {session.shift_title ? (
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {session.shift_title}
              </p>
            ) : null}
            <IconStat icon={FiClock} label="Đóng lúc">
              {formatDateTimeZoned(session.closes_at, timeZone)}
            </IconStat>
          </div>
        ))}
      </div>
      <div>
        <Link
          href={activityHref(organizationSlug, activityId, "/attendance")}
          className={primaryButton}
        >
          <BsQrCode aria-hidden="true" />
          Mở mã QR
        </Link>
      </div>
    </section>
  );
}
