import Link from "next/link";
import { FiAward, FiCalendar, FiClock, FiDownload } from "react-icons/fi";
import { ACTIVITY_STATUS_LABELS, formatDateTime } from "@/lib/activities";
import { certificateHref, certificatePdfHref } from "@/lib/certificates";
import { type MemberActivity, memberHoursText } from "@/lib/memberProfile";
import RegistrationBadge from "../activities/RegistrationBadge";
import Caption from "../Caption";
import EmptyState from "../EmptyState";
import IconStat from "../IconStat";
import { captionButton, mutedText, panel, sectionTitle, tagChip } from "../ui";

// The member's registrations for this organization's activities, newest first.
export default function MemberHistory({
  history,
  total,
  activityBase,
  timeZone,
}: {
  history: MemberActivity[];
  total: number;
  activityBase: string;
  timeZone: string;
}) {
  return (
    <section className={`${panel} flex flex-col gap-3 p-4 sm:p-6`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className={sectionTitle}>Lịch sử tham gia</h2>
        {total > history.length ? (
          <p className={mutedText}>
            {history.length} gần nhất trên {total} lượt
          </p>
        ) : null}
      </div>
      {history.length === 0 ? (
        <EmptyState
          title="Chưa đăng ký hoạt động nào"
          description="Các hoạt động của tổ chức mà thành viên này đăng ký sẽ hiện ở đây."
          icon={FiCalendar}
          tone="teal"
        />
      ) : (
        <ul className="flex flex-col divide-y divide-slate-200 dark:divide-slate-800">
          {history.map((row) => (
            <li
              key={row.registration_id}
              className="flex flex-wrap items-center gap-3 py-3"
            >
              <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
                <Link
                  href={`${activityBase}/${encodeURIComponent(row.activity_id)}`}
                  className="font-semibold break-words transition-colors hover:text-teal-700 dark:hover:text-teal-400"
                >
                  {row.activity_title}
                </Link>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <IconStat icon={FiCalendar} label="Thời gian">
                    {formatDateTime(row.start_at, timeZone)}
                  </IconStat>
                  {row.hours !== 0 ? (
                    <IconStat icon={FiClock} label="Giờ tình nguyện">
                      {memberHoursText(row.hours)}
                    </IconStat>
                  ) : null}
                </div>
                {row.shift_title ? (
                  <p className={`${mutedText} truncate`}>{row.shift_title}</p>
                ) : null}
              </div>
              {row.activity_status === "cancelled" ? (
                <span className={tagChip}>
                  {ACTIVITY_STATUS_LABELS.cancelled}
                </span>
              ) : null}
              <RegistrationBadge status={row.status} />
              {row.certificate_serial ? (
                <>
                  <Link
                    href={certificateHref(row.certificate_serial)}
                    aria-label="Xem chứng nhận"
                    title="Xem chứng nhận"
                    className={captionButton}
                  >
                    <FiAward aria-hidden="true" />
                    <Caption>Chứng nhận</Caption>
                  </Link>
                  <a
                    href={certificatePdfHref(row.certificate_serial)}
                    aria-label="Tải PDF chứng nhận"
                    title="Tải PDF chứng nhận"
                    className={captionButton}
                  >
                    <FiDownload aria-hidden="true" />
                    <Caption>Tải PDF</Caption>
                  </a>
                </>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
