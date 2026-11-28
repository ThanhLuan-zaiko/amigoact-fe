import Link from "next/link";
import { Suspense } from "react";
import { FiActivity, FiFileText, FiShield, FiUsers } from "react-icons/fi";
import EmptyState from "@/app/_components/EmptyState";
import { mutedText, panel } from "@/app/_components/ui";
import { getPlatformStats } from "@/lib/platformAdmin";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className={`${panel} p-4`}>
      <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
      <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
        {value}
      </div>
    </div>
  );
}

async function PlatformStats() {
  const stats = await getPlatformStats();
  if (!stats) {
    return (
      <EmptyState
        title="Không tải được thống kê"
        description="Hãy thử tải lại trang."
      />
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Tổ chức đang hoạt động"
          value={stats.organizations_active}
        />
        <Stat
          label="Tổ chức bị đình chỉ"
          value={stats.organizations_suspended}
        />
        <Stat label="Chờ xác minh" value={stats.verification_pending} />
        <Stat label="Tổ chức bị ẩn" value={stats.organizations_hidden} />
        <Stat label="Đã xác minh" value={stats.organizations_verified} />
        <Stat label="Đã xóa" value={stats.organizations_deleted} />
        <Stat label="Người dùng" value={stats.users_total} />
        <Stat label="Hoạt động" value={stats.activities_total} />
      </section>
      <section
        className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
      >
        <Link
          href="/platform/organizations"
          className="flex items-center gap-3 p-4 font-semibold text-teal-700 dark:text-teal-400"
        >
          <FiShield /> Kiểm duyệt tổ chức
        </Link>
        <Link
          href="/platform/admins"
          className="flex items-center gap-3 p-4 font-semibold text-teal-700 dark:text-teal-400"
        >
          <FiUsers /> Quản lý quản trị viên
        </Link>
        <Link
          href="/platform/audit-logs"
          className="flex items-center gap-3 p-4 font-semibold text-teal-700 dark:text-teal-400"
        >
          <FiFileText /> Xem nhật ký kiểm soát
        </Link>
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
