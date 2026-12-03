import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  FiCalendar,
  FiClock,
  FiList,
  FiMapPin,
  FiUserPlus,
  FiUsers,
  FiWatch,
  FiWifi,
} from "react-icons/fi";
import {
  ACTIVITY_STATUS_LABELS,
  formatDateTimeZoned,
  formatTimeRange,
  seatsText,
} from "@/lib/activities";
import { getActivity } from "@/lib/activityApi";
import { canIssueCertificates } from "@/lib/certificates";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import ManageActions from "../../../../../_components/activities/ManageActions";
import RegisterControls from "../../../../../_components/activities/RegisterControls";
import AttendanceShortcut from "../../../../../_components/attendance/AttendanceShortcut";
import CertificatePanel from "../../../../../_components/certificates/CertificatePanel";
import IconStat from "../../../../../_components/IconStat";
import { mutedText, panel, tagChip } from "../../../../../_components/ui";

async function ActivityContent({
  params,
}: {
  params: PageProps<"/org/[slug]/activities/[id]">["params"];
}) {
  const { slug, id } = await params;
  const activity = await getActivity(id);
  if (!activity || activity.organization_slug !== slug) {
    notFound();
  }
  const timeZone = await viewerTimeZone();
  const place = [activity.location, activity.address, activity.city]
    .filter(Boolean)
    .join(", ");

  // The activity sits on the left. Seats and the manager's actions sit on the right on wide screens.
  return (
    <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <article className={`${panel} flex min-w-0 flex-col gap-4 p-4 sm:p-6`}>
        <header className="flex flex-col gap-2">
          <div className="flex flex-wrap items-start gap-2">
            <h1 className="min-w-0 flex-1 basis-56 text-2xl font-extrabold tracking-tight break-words">
              {activity.title}
            </h1>
            <span className={`${tagChip} shrink-0`}>
              {ACTIVITY_STATUS_LABELS[activity.status]}
            </span>
          </div>
          <Link
            href={`/org/${activity.organization_slug}`}
            className="w-fit text-sm font-semibold text-teal-700 hover:underline dark:text-teal-400"
          >
            {activity.organization_name}
          </Link>
        </header>

        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {activity.start_at ? (
            <IconStat icon={FiCalendar} label="Thời gian">
              {formatTimeRange(activity.start_at, activity.end_at, timeZone)}
            </IconStat>
          ) : null}
          {activity.is_remote ? (
            <IconStat icon={FiWifi} label="Trực tuyến">
              Online
            </IconStat>
          ) : place ? (
            <IconStat icon={FiMapPin} label="Địa điểm">
              {place}
            </IconStat>
          ) : null}
          {activity.waitlist_count > 0 ? (
            <IconStat icon={FiList} label="Danh sách chờ">
              {activity.waitlist_count}
            </IconStat>
          ) : null}
          {activity.hours_awarded !== null ? (
            <IconStat icon={FiClock} label="Giờ tình nguyện">
              {activity.hours_awarded}h
            </IconStat>
          ) : null}
        </div>

        {activity.description ? (
          <p className="border-t border-slate-200 pt-4 text-base leading-7 break-words dark:border-slate-800 whitespace-pre-line text-slate-700 dark:text-slate-300">
            {activity.description}
          </p>
        ) : null}
      </article>
      <div className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-40 xl:max-h-[calc(100dvh-11rem)] xl:overflow-y-auto">
        {activity.viewer.can_manage ? (
          <Suspense fallback={null}>
            <AttendanceShortcut
              activityId={activity.id}
              organizationSlug={activity.organization_slug}
              timeZone={timeZone}
            />
          </Suspense>
        ) : null}
        <section className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <FiUserPlus aria-hidden="true" />
            Đăng ký tham gia
          </h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <IconStat icon={FiUsers} label="Số chỗ">
              {seatsText(activity.seats_taken, activity.capacity)}
            </IconStat>
            {activity.registration_deadline ? (
              <IconStat icon={FiWatch} label="Hạn đăng ký">
                {formatDateTimeZoned(activity.registration_deadline, timeZone)}
              </IconStat>
            ) : null}
          </div>
          <RegisterControls activity={activity} timeZone={timeZone} />
        </section>
        {activity.viewer.can_manage ? (
          <ManageActions activity={activity} />
        ) : null}
        {activity.viewer.can_manage && canIssueCertificates(activity.status) ? (
          <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
            <CertificatePanel
              activityId={activity.id}
              organizationSlug={activity.organization_slug}
              timeZone={timeZone}
            />
          </Suspense>
        ) : null}
      </div>
    </div>
  );
}

export default function ActivityPage({
  params,
}: PageProps<"/org/[slug]/activities/[id]">) {
  return (
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <ActivityContent params={params} />
    </Suspense>
  );
}
