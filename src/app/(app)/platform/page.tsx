import Link from "next/link";
import { Suspense } from "react";
import {
  FiActivity,
  FiCheckCircle,
  FiClock,
  FiEyeOff,
  FiFileText,
  FiShield,
  FiSlash,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import BarListChart from "@/app/_components/charts/BarListChart";
import EmptyState from "@/app/_components/EmptyState";
import IconTile from "@/app/_components/IconTile";
import { mutedText, panel } from "@/app/_components/ui";
import type { DomainTone } from "@/lib/domainPalette";
import { DOMAIN_TEXT } from "@/lib/domainPalette";
import { getPlatformAccess, getPlatformStats } from "@/lib/platformAdmin";

// Platform counts are whole numbers, with the Vietnamese thousands separator.
function countText(value: number): string {
  return Math.round(value).toLocaleString("vi-VN");
}

function Stat({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: Parameters<typeof IconTile>[0]["icon"];
  tone: DomainTone;
}) {
  return (
    <div className={`${panel} flex items-center gap-3 p-4`}>
      <IconTile icon={icon} tone={tone} size="sm" />
      <div className="min-w-0">
        <div className="truncate text-sm text-slate-500 dark:text-slate-400">
          {label}
        </div>
        <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {value}
        </div>
      </div>
    </div>
  );
}

async function PlatformStats() {
  const [stats, access] = await Promise.all([
    getPlatformStats(),
    getPlatformAccess(),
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
  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Tổ chức đang hoạt động"
          value={stats.organizations_active}
          icon={FiUsers}
          tone="indigo"
        />
        <Stat
          label="Tổ chức bị đình chỉ"
          value={stats.organizations_suspended}
          icon={FiSlash}
          tone="amber"
        />
        <Stat
          label="Chờ xác minh"
          value={stats.verification_pending}
          icon={FiClock}
          tone="sky"
        />
        <Stat
          label="Tổ chức bị ẩn"
          value={stats.organizations_hidden}
          icon={FiEyeOff}
          tone="violet"
        />
        <Stat
          label="Đã xác minh"
          value={stats.organizations_verified}
          icon={FiCheckCircle}
          tone="green"
        />
        <Stat
          label="Đã xóa"
          value={stats.organizations_deleted}
          icon={FiTrash2}
          tone="rose"
        />
        <Stat
          label="Người dùng"
          value={stats.users_total}
          icon={FiUsers}
          tone="teal"
        />
        <Stat
          label="Hoạt động"
          value={stats.activities_total}
          icon={FiActivity}
          tone="green"
        />
      </section>
      <section className="grid gap-3 lg:grid-cols-2">
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Tình trạng tổ chức
          </h2>
          <BarListChart
            rows={[
              {
                key: "active",
                label: "Đang hoạt động",
                hours: stats.organizations_active,
              },
              {
                key: "suspended",
                label: "Bị đình chỉ",
                hours: stats.organizations_suspended,
              },
              {
                key: "hidden",
                label: "Bị ẩn",
                hours: stats.organizations_hidden,
              },
              {
                key: "deleted",
                label: "Đã xóa",
                hours: stats.organizations_deleted,
              },
            ]}
            description="Số tổ chức theo tình trạng"
            formatValue={countText}
          />
        </div>
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Quy mô nền tảng
          </h2>
          <BarListChart
            rows={[
              { key: "users", label: "Người dùng", hours: stats.users_total },
              {
                key: "organizations",
                label: "Tổ chức",
                hours: stats.organizations_total,
              },
              {
                key: "activities",
                label: "Hoạt động",
                hours: stats.activities_total,
              },
              { key: "posts", label: "Bài viết", hours: stats.posts_total },
            ]}
            description="Quy mô nền tảng theo số lượng"
            formatValue={countText}
          />
        </div>
      </section>
      <section
        className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
      >
        <Link
          href="/platform/organizations"
          className={`flex items-center gap-3 p-4 font-semibold transition-colors hover:bg-violet-50 dark:hover:bg-violet-950/40 ${DOMAIN_TEXT.violet}`}
        >
          <FiShield /> Kiểm duyệt tổ chức
        </Link>
        {access?.permissions.includes("platform.admins.read") ? (
          <Link
            href="/platform/admins"
            className={`flex items-center gap-3 p-4 font-semibold transition-colors hover:bg-violet-50 dark:hover:bg-violet-950/40 ${DOMAIN_TEXT.violet}`}
          >
            <FiUsers /> Quản lý quản trị viên
          </Link>
        ) : null}
        {access?.permissions.includes("platform.audit.read") ? (
          <Link
            href="/platform/audit-logs"
            className={`flex items-center gap-3 p-4 font-semibold transition-colors hover:bg-violet-50 dark:hover:bg-violet-950/40 ${DOMAIN_TEXT.violet}`}
          >
            <FiFileText /> Xem nhật ký kiểm soát
          </Link>
        ) : null}
        <div className="flex items-center gap-3 p-4 text-slate-500 dark:text-slate-400">
          <FiActivity /> {stats.posts_total} bài viết trên toàn nền tảng
        </div>
      </section>
    </div>
  );
}

export default function PlatformPage() {
  return (
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <PlatformStats />
    </Suspense>
  );
}
