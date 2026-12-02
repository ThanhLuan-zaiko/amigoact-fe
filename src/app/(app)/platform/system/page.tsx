import { Suspense } from "react";
import {
  FiActivity,
  FiCheckCircle,
  FiCpu,
  FiDatabase,
  FiMail,
  FiRadio,
  FiXCircle,
} from "react-icons/fi";
import EmptyState from "@/app/_components/EmptyState";
import { mutedText, panel } from "@/app/_components/ui";
import { formatDateTime } from "@/lib/activities";
import { getPlatformAccess } from "@/lib/platformAdmin";
import { getSystemHealth } from "@/lib/platformData";
import { formatBytes, formatCount, formatUptime } from "@/lib/platformInsights";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import { TileSkeleton } from "../_components/Skeleton";

function Card({
  title,
  icon: Icon,
  ok,
  rows,
}: {
  title: string;
  icon: typeof FiDatabase;
  ok?: boolean;
  rows: [string, string][];
}) {
  return (
    <section className={`${panel} flex flex-col gap-3 p-4 sm:p-6`}>
      <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
        <Icon
          aria-hidden="true"
          className="text-violet-700 dark:text-violet-400"
        />
        {title}
        {ok === undefined ? null : ok ? (
          <FiCheckCircle
            aria-label="Ổn định"
            className="ml-auto text-green-700 dark:text-green-400"
          />
        ) : (
          <FiXCircle
            aria-label="Cần kiểm tra"
            className="ml-auto text-amber-700 dark:text-amber-400"
          />
        )}
      </h2>
      <dl className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className={mutedText}>{label}</dt>
            <dd className="text-right font-medium text-slate-900 dark:text-slate-100">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

async function SystemArea() {
  const access = await getPlatformAccess();
  if (!access?.permissions.includes("platform.system.read")) {
    return (
      <EmptyState
        title="Không có quyền"
        description="Chỉ quản trị viên nền tảng xem được tình trạng hệ thống."
      />
    );
  }
  const [health, timeZone] = await Promise.all([
    getSystemHealth(),
    viewerTimeZone(),
  ]);
  if (!health) {
    return (
      <EmptyState
        title="Không kết nối được máy chủ"
        description="Backend hoặc database không phản hồi. Hãy kiểm tra dịch vụ rồi tải lại trang."
        tone="violet"
      />
    );
  }
  const now = new Date(health.server_time);
  const slow = health.database_latency_ms > 200;
  return (
    <div className="flex flex-col gap-4">
      <p className={mutedText}>
        Số liệu tại {formatDateTime(health.server_time, timeZone)}. Số socket
        chỉ tính tiến trình backend trả lời lần này.
      </p>
      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
        <Card
          title="Database"
          icon={FiDatabase}
          ok={health.database_ok && !slow}
          rows={[
            [
              "Độ trễ",
              `${health.database_latency_ms.toLocaleString("vi-VN")} ms`,
            ],
            ["Dung lượng", formatBytes(health.database_size_bytes)],
            ["PostgreSQL", health.database_version],
          ]}
        />
        <Card
          title="Realtime"
          icon={FiRadio}
          rows={[
            ["Socket đang mở", formatCount(health.realtime_sockets)],
            ["Người đang kết nối", formatCount(health.realtime_people)],
            ["Topic có người nghe", formatCount(health.realtime_topics)],
          ]}
        />
        <Card
          title="Email"
          icon={FiMail}
          ok={health.smtp_configured}
          rows={[
            [
              "SMTP",
              health.smtp_configured
                ? "Đã cấu hình"
                : "Chưa cấu hình: email chỉ ghi vào log",
            ],
          ]}
        />
        <Card
          title="Ứng dụng"
          icon={FiCpu}
          rows={[
            ["Phiên bản", health.app_version],
            ["Python", health.python_version],
            ["Đã chạy", formatUptime(health.started_at, now)],
          ]}
        />
      </div>
      <section className={`${panel} flex items-center gap-3 p-4`}>
        <FiActivity
          aria-hidden="true"
          className="text-violet-700 dark:text-violet-400"
        />
        <span className="text-sm text-slate-700 dark:text-slate-300">
          {formatCount(health.sessions_last_24h)} phiên đăng nhập hoạt động
          trong 24 giờ qua.
        </span>
      </section>
    </div>
  );
}

export default function PlatformSystemPage() {
  return (
    <Suspense fallback={<TileSkeleton />}>
      <SystemArea />
    </Suspense>
  );
}
