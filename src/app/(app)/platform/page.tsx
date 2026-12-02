import Link from "next/link";
import { Suspense } from "react";
import {
  FiActivity,
  FiBriefcase,
  FiClock,
  FiEyeOff,
  FiFlag,
  FiLock,
  FiSlash,
  FiUsers,
} from "react-icons/fi";
import AreaLineChart from "@/app/_components/charts/AreaLineChart";
import EmptyState from "@/app/_components/EmptyState";
import { mutedText, panel } from "@/app/_components/ui";
import { getPlatformAccess, getPlatformStats } from "@/lib/platformAdmin";
import { getPlatformTrends, recentAuditLogs } from "@/lib/platformData";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import RecentActivity from "./_components/RecentActivity";
import ScaleStrip from "./_components/ScaleStrip";
import { TileSkeleton } from "./_components/Skeleton";
import StatTile from "./_components/StatTile";
import TrendTile from "./_components/TrendTile";

const LIST = "/platform/organizations";
const PERIODS = [7, 30, 90] as const;

function period(raw: string | string[] | undefined): number {
  const value = Number(typeof raw === "string" ? raw : "");
  return (PERIODS as readonly number[]).includes(value) ? value : 30;
}

function dayLabel(day: string): { label: string; title: string } {
  return {
    label: day.slice(8, 10),
    title: `${day.slice(8, 10)}/${day.slice(5, 7)}`,
  };
}

async function Overview({ searchParams }: PageProps<"/platform">) {
  const days = period((await searchParams).days);
  const [stats, trends, access, timeZone] = await Promise.all([
    getPlatformStats(),
    getPlatformTrends(days),
    getPlatformAccess(),
    viewerTimeZone(),
  ]);
  if (!stats) {
    return (
      <EmptyState
        title="Không tải được thống kê"
        description="Hãy thử tải lại trang."
        tone="violet"
      />
    );
  }
  const can = (code: string) => access?.permissions.includes(code) ?? false;
  const logs = can("platform.audit.read") ? await recentAuditLogs(8) : null;
  const oldest = trends?.oldest_pending_at
    ? Math.max(
        0,
        Math.floor(
          (Date.now() - Date.parse(trends.oldest_pending_at)) / 86400000,
        ),
      )
    : null;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <section className="flex flex-col gap-3" aria-labelledby="queue-title">
          <h2
            id="queue-title"
            className="font-semibold text-slate-900 dark:text-slate-100"
          >
            Cần xử lý
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
            <StatTile
              label="Chờ xác minh"
              value={stats.verification_pending}
              icon={FiClock}
              tone="sky"
              href={`${LIST}?legal_status=pending&sort=created_at&dir=asc`}
              hint={
                oldest !== null ? `Hồ sơ cũ nhất: ${oldest} ngày` : undefined
              }
            />
            {can("platform.reports.read") ? (
              <StatTile
                label="Báo cáo đang mở"
                value={stats.reports_open}
                icon={FiFlag}
                tone="rose"
                href="/platform/reports"
              />
            ) : null}
            <StatTile
              label="Tổ chức bị đình chỉ"
              value={stats.organizations_suspended}
              icon={FiSlash}
              tone="amber"
              href={`${LIST}?state=suspended`}
            />
            <StatTile
              label="Bị nền tảng ẩn"
              value={stats.organizations_hidden}
              icon={FiEyeOff}
              tone="violet"
              href={`${LIST}?visibility=hidden`}
            />
            {can("platform.users.read") ? (
              <StatTile
                label="Tài khoản bị khóa"
                value={stats.users_suspended}
                icon={FiLock}
                tone="amber"
                href="/platform/users?state=suspended"
              />
            ) : null}
          </div>
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="trend-title">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="trend-title"
              className="font-semibold text-slate-900 dark:text-slate-100"
            >
              Tăng trưởng {days} ngày qua
            </h2>
            <nav aria-label="Khoảng thời gian" className="flex gap-1">
              {PERIODS.map((value) => (
                <Link
                  key={value}
                  href={`/platform?days=${value}`}
                  aria-current={value === days ? "page" : undefined}
                  className={`rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors ${
                    value === days
                      ? "border-violet-700 bg-violet-50 text-violet-700 dark:border-violet-400 dark:bg-violet-950/40 dark:text-violet-400"
                      : "border-slate-200 text-slate-600 hover:border-violet-300 dark:border-slate-800 dark:text-slate-300"
                  }`}
                >
                  {value} ngày
                </Link>
              ))}
            </nav>
          </div>
          {trends ? (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <TrendTile
                  label="Người dùng mới"
                  trend={trends.users}
                  days={days}
                  icon={FiUsers}
                  tone="teal"
                />
                <TrendTile
                  label="Tổ chức mới"
                  trend={trends.organizations}
                  days={days}
                  icon={FiBriefcase}
                  tone="indigo"
                />
                <TrendTile
                  label="Hoạt động mới"
                  trend={trends.activities}
                  days={days}
                  icon={FiActivity}
                  tone="green"
                />
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Người dùng mới theo ngày
                  </h3>
                  <AreaLineChart
                    points={trends.by_day.map((row) => ({
                      key: row.day,
                      ...dayLabel(row.day),
                      value: row.users,
                    }))}
                    seriesLabel="Người dùng mới"
                    description={`Người dùng mới mỗi ngày, ${days} ngày qua`}
                    unit="count"
                    tone="teal"
                  />
                </div>
                <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    Tổ chức mới theo ngày
                  </h3>
                  <AreaLineChart
                    points={trends.by_day.map((row) => ({
                      key: row.day,
                      ...dayLabel(row.day),
                      value: row.organizations,
                    }))}
                    seriesLabel="Tổ chức mới"
                    description={`Tổ chức mới mỗi ngày, ${days} ngày qua`}
                    unit="count"
                    tone="indigo"
                  />
                </div>
              </div>
            </>
          ) : (
            <p className={mutedText}>Không tải được số liệu xu hướng.</p>
          )}
        </section>

        <ScaleStrip stats={stats} />
      </div>
      {logs ? (
        <RecentActivity
          logs={logs.items}
          timeZone={timeZone}
          moreHref="/platform/audit-logs"
        />
      ) : null}
    </div>
  );
}

export default function PlatformPage(props: PageProps<"/platform">) {
  return (
    <Suspense fallback={<TileSkeleton />}>
      <Overview {...props} />
    </Suspense>
  );
}
