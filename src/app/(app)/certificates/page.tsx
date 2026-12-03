import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  FiAward,
  FiCalendar,
  FiClock,
  FiExternalLink,
  FiUsers,
} from "react-icons/fi";
import Caption from "@/app/_components/Caption";
import { activityHref } from "@/lib/activityRoutes";
import { hoursText } from "@/lib/attendance";
import { requireUser } from "@/lib/auth";
import { getMyCertificates } from "@/lib/certificateApi";
import { certificateSeries } from "@/lib/certificateSeries";
import { CERTIFICATE_STATUS_LABELS } from "@/lib/certificates";
import { periodLabel, periodTitle } from "@/lib/hoursStats";
import { MY_CERTIFICATE_EVENTS } from "@/lib/liveEvents";
import { formatDate } from "@/lib/organizations";
import { ME } from "@/lib/realtime";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import ColumnChart from "../../_components/charts/ColumnChart";
import EmptyState from "../../_components/EmptyState";
import IconStat from "../../_components/IconStat";
import PageHeader from "../../_components/PageHeader";
import LiveRefresh from "../../_components/realtime/LiveRefresh";
import {
  captionButton,
  mutedText,
  panel,
  splitList,
  splitRow,
  tagChip,
} from "../../_components/ui";

export const metadata: Metadata = { title: "Chứng nhận của tôi | AmigoACT" };

async function MyCertificatesContent() {
  await requireUser("/certificates");
  const certificates = await getMyCertificates();
  const timeZone = await viewerTimeZone();
  if (!certificates) {
    return (
      <p className={mutedText}>Không tải được dữ liệu. Vui lòng thử lại.</p>
    );
  }
  if (certificates.length === 0) {
    return (
      <EmptyState
        title="Chưa có chứng nhận nào"
        description="Chứng nhận được cấp sau khi hoạt động bạn đã điểm danh kết thúc."
        icon={FiAward}
        tone="amber"
      />
    );
  }
  const series = certificateSeries(certificates, new Date());
  return (
    <div className="flex flex-col gap-6">
      <section className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
        <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
          <FiAward
            aria-hidden="true"
            className="text-amber-700 dark:text-amber-400"
          />
          Giờ được chứng nhận theo tháng
        </h2>
        <ColumnChart
          points={series.map((row) => ({
            key: row.period,
            label: periodLabel(row.period, "month"),
            title: `${periodTitle(row.period, "month")}: ${row.count} chứng nhận`,
            awarded: row.hours,
            adjusted: 0,
          }))}
          names={{ awarded: "Giờ được ghi" }}
          description="Giờ được chứng nhận theo tháng trong 12 tháng gần nhất"
        />
      </section>
      <ul className={`${panel} ${splitList} px-4`}>
        {certificates.map((certificate) => (
          <li
            key={certificate.id}
            className={`flex items-start gap-3 py-3 ${splitRow}`}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Link
                href={activityHref(
                  certificate.organization_slug,
                  certificate.activity_id,
                )}
                className="font-semibold break-words transition-colors hover:text-teal-700 dark:hover:text-teal-400"
              >
                {certificate.activity_title}
              </Link>
              <p className="font-mono text-xs break-all text-slate-600 dark:text-slate-400">
                {certificate.serial_no}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <IconStat icon={FiUsers} label="Tổ chức">
                  {certificate.organization_name}
                </IconStat>
                <IconStat icon={FiClock} label="Số giờ">
                  {hoursText(certificate.hours)}
                </IconStat>
                <IconStat icon={FiCalendar} label="Ngày cấp">
                  {formatDate(certificate.issued_at, timeZone)}
                </IconStat>
              </div>
            </div>
            <span className={`${tagChip} shrink-0`}>
              {CERTIFICATE_STATUS_LABELS[certificate.status]}
            </span>
            <Link
              href={`/certificates/verify/${encodeURIComponent(certificate.serial_no)}`}
              aria-label="Xem và in"
              title="Xem và in"
              className={captionButton}
            >
              <FiExternalLink aria-hidden="true" />
              <Caption>Xem, in</Caption>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function MyCertificatesPage() {
  return (
    <div className="flex w-full flex-col gap-4">
      <PageHeader
        title="Chứng nhận của tôi"
        description="Mỗi chứng nhận có số serial riêng để xác minh công khai."
        icon={FiAward}
        tone="amber"
      />
      <LiveRefresh topic={ME} types={MY_CERTIFICATE_EVENTS} />
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <MyCertificatesContent />
      </Suspense>
    </div>
  );
}
