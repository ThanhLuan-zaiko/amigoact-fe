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
import DonutChart from "@/app/_components/charts/DonutChart";
import VerticalBarChart from "@/app/_components/charts/VerticalBarChart";
import EmptyState from "@/app/_components/EmptyState";
import { mutedText, panel } from "@/app/_components/ui";
import { DOMAIN_TEXT } from "@/lib/domainPalette";
import { getPlatformAccess, getPlatformStats } from "@/lib/platformAdmin";
import StatTile from "./_components/StatTile";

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
        <StatTile
          label="Tổ chức đang hoạt động"
          value={stats.organizations_active}
          icon={FiUsers}
          tone="indigo"
        />
        <StatTile
          label="Tổ chức bị đình chỉ"
          value={stats.organizations_suspended}
          icon={FiSlash}
          tone="amber"
        />
        <StatTile
          label="Chờ xác minh"
          value={stats.verification_pending}
          icon={FiClock}
          tone="sky"
        />
        <StatTile
          label="Tổ chức bị ẩn"
          value={stats.organizations_hidden}
          icon={FiEyeOff}
          tone="violet"
        />
        <StatTile
          label="Đã xác minh"
          value={stats.organizations_verified}
          icon={FiCheckCircle}
          tone="green"
        />
        <StatTile
          label="Đã xóa"
          value={stats.organizations_deleted}
          icon={FiTrash2}
          tone="rose"
        />
        <StatTile
          label="Người dùng"
          value={stats.users_total}
          icon={FiUsers}
          tone="teal"
        />
        <StatTile
          label="Hoạt động"
          value={stats.activities_total}
          icon={FiActivity}
          tone="green"
        />
      </section>
      <section className="grid gap-3 lg:grid-cols-2">
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Trạng thái tổ chức
          </h2>
          <DonutChart
            items={[
              {
                key: "active",
                label: "Đang hoạt động",
                value: stats.organizations_active,
                tone: "indigo",
              },
              {
                key: "suspended",
                label: "Bị đình chỉ",
                value: stats.organizations_suspended,
                tone: "amber",
              },
              {
                key: "deleted",
                label: "Đã xóa",
                value: stats.organizations_deleted,
                tone: "rose",
              },
            ]}
            totalLabel="Tổ chức"
            description="Số tổ chức theo trạng thái"
          />
        </div>
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Quy mô nền tảng
          </h2>
          <VerticalBarChart
            items={[
              {
                key: "users",
                label: "Người dùng",
                value: stats.users_total,
                tone: "teal",
              },
              {
                key: "organizations",
                label: "Tổ chức",
                value: stats.organizations_total,
                tone: "indigo",
              },
              {
                key: "activities",
                label: "Hoạt động",
                value: stats.activities_total,
                tone: "green",
              },
              {
                key: "posts",
                label: "Bài viết",
                value: stats.posts_total,
                tone: "sky",
              },
            ]}
            description="Quy mô nền tảng theo số lượng"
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
