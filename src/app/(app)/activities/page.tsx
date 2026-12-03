import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BsQrCode } from "react-icons/bs";
import {
  FiAward,
  FiCalendar,
  FiCheck,
  FiClock,
  FiCompass,
  FiDownload,
  FiFlag,
  FiMapPin,
  FiX,
} from "react-icons/fi";
import { cancelRegistration } from "@/app/_actions/activities";
import Caption from "@/app/_components/Caption";
import BarListChart from "@/app/_components/charts/BarListChart";
import DonutChart from "@/app/_components/charts/DonutChart";
import { formatDateTime } from "@/lib/activities";
import { getMyRegistrations } from "@/lib/activityApi";
import { activityHref } from "@/lib/activityRoutes";
import { APPEAL_STATUS_LABELS } from "@/lib/attendance";
import { requireUser } from "@/lib/auth";
import { certificateHref, certificatePdfHref } from "@/lib/certificates";
import {
  MY_CERTIFICATE_EVENTS,
  MY_REGISTRATION_EVENTS,
} from "@/lib/liveEvents";
import { ME } from "@/lib/realtime";
import {
  registrationStatusSlices,
  registrationsByOrg,
} from "@/lib/summaryCharts";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import RegistrationBadge from "../../_components/activities/RegistrationBadge";
import AppealButton from "../../_components/attendance/AppealButton";
import EmptyState from "../../_components/EmptyState";
import IconStat from "../../_components/IconStat";
import ActionButton from "../../_components/organizations/ActionButton";
import PageHeader from "../../_components/PageHeader";
import LiveRefresh from "../../_components/realtime/LiveRefresh";
import {
  captionButton,
  mutedText,
  panel,
  primaryButton,
  splitList,
  splitRow,
  tagChip,
} from "../../_components/ui";

export const metadata: Metadata = {
  title: "Hoạt động của tôi | AmigoACT",
};

// A registration changed, or a certificate was issued or revoked.
const MY_ACTIVITY_EVENTS = [
  ...MY_REGISTRATION_EVENTS,
  ...MY_CERTIFICATE_EVENTS,
] as const;

async function MyActivities() {
  await requireUser("/activities");
  const registrations = await getMyRegistrations();
  const timeZone = await viewerTimeZone();
  if (registrations.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4">
        <div className="w-full">
          <EmptyState
            title="Bạn chưa đăng ký hoạt động nào"
            description="Các hoạt động bạn đăng ký sẽ hiện ở đây."
            icon={FiCalendar}
            tone="teal"
          />
        </div>
        <Link href="/?tab=activities" className={primaryButton}>
          <FiCompass aria-hidden="true" />
          Khám phá
        </Link>
      </div>
    );
  }
  const statusSlices = registrationStatusSlices(registrations);
  const byOrg = registrationsByOrg(registrations);
  return (
    <div className="flex flex-col gap-4">
      <section className="grid gap-3 lg:grid-cols-2">
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Trạng thái đăng ký
          </h2>
          <DonutChart
            items={statusSlices}
            totalLabel="Lượt đăng ký"
            description="Số lượt đăng ký hoạt động theo trạng thái"
          />
        </div>
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Tham gia theo tổ chức
          </h2>
          <BarListChart
            rows={byOrg}
            description="Số hoạt động bạn đăng ký theo tổ chức"
            unit="count"
            showPercent
          />
        </div>
      </section>
      <ul className={`${panel} ${splitList} px-4`}>
        {registrations.map((registration) => (
          <li
            key={registration.id}
            className={`flex flex-wrap items-center gap-3 py-3 ${splitRow}`}
          >
            <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
              <Link
                href={activityHref(
                  registration.organization_slug,
                  registration.activity_id,
                )}
                className="font-semibold break-words transition-colors hover:text-teal-700 dark:hover:text-teal-400"
              >
                {registration.activity_title}
              </Link>
              <p className={`${mutedText} truncate`}>
                {registration.organization_name}
                {registration.shift_title
                  ? ` · ${registration.shift_title}`
                  : ""}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <IconStat icon={FiCalendar} label="Thời gian">
                  {formatDateTime(registration.start_at, timeZone)}
                </IconStat>
                {registration.location ? (
                  <IconStat icon={FiMapPin} label="Địa điểm">
                    {registration.location}
                  </IconStat>
                ) : null}
              </div>
            </div>
            <RegistrationBadge
              status={registration.status}
              waitlistPosition={registration.waitlist_position}
            />
            {registration.attendance === "pending" ? (
              <span className={`${tagChip} gap-1`}>
                <BsQrCode aria-hidden="true" />
                Chờ xác nhận
              </span>
            ) : null}
            {registration.attendance === "verified" &&
            registration.status !== "attended" ? (
              <span className={`${tagChip} gap-1`}>
                <FiCheck aria-hidden="true" />
                Có mặt
              </span>
            ) : null}
            {registration.appeal_status ? (
              <span className={`${tagChip} gap-1`}>
                <FiFlag aria-hidden="true" />
                {APPEAL_STATUS_LABELS[registration.appeal_status]}
              </span>
            ) : null}
            {registration.certificate_serial ? (
              <>
                <Link
                  href={certificateHref(registration.certificate_serial)}
                  aria-label="Xem chứng nhận"
                  title="Xem chứng nhận"
                  className={captionButton}
                >
                  <FiAward aria-hidden="true" />
                  <Caption>Chứng nhận</Caption>
                </Link>
                <a
                  href={certificatePdfHref(registration.certificate_serial)}
                  aria-label="Tải PDF chứng nhận"
                  title="Tải PDF chứng nhận"
                  className={captionButton}
                >
                  <FiDownload aria-hidden="true" />
                  <Caption>Tải PDF</Caption>
                </a>
              </>
            ) : null}
            {registration.can_appeal ? (
              <AppealButton registrationId={registration.id} />
            ) : null}
            {registration.can_cancel ? (
              <ActionButton
                action={cancelRegistration.bind(null, registration.id)}
                label="Hủy đăng ký"
                className={captionButton}
                confirmLabel="Hủy đăng ký?"
              >
                <FiX aria-hidden="true" />
                <Caption>Hủy đăng ký</Caption>
              </ActionButton>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ActivitiesPage() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Hoạt động của tôi"
        description="Hoạt động bạn đã đăng ký và lịch điểm danh."
        icon={FiCalendar}
        tone="teal"
        actions={
          <>
            <Link
              href="/hours"
              aria-label="Giờ tình nguyện"
              title="Giờ tình nguyện"
              className={captionButton}
            >
              <FiClock aria-hidden="true" />
              <Caption>Giờ</Caption>
            </Link>
            <Link href="/checkin" className={primaryButton}>
              <BsQrCode aria-hidden="true" />
              Điểm danh
            </Link>
          </>
        }
      />
      <LiveRefresh topic={ME} types={MY_ACTIVITY_EVENTS} />
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <MyActivities />
      </Suspense>
    </div>
  );
}
