import { Suspense } from "react";
import { FiCheckCircle, FiServer, FiShield } from "react-icons/fi";
import EmptyState from "@/app/_components/EmptyState";
import { mutedText, panel } from "@/app/_components/ui";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/organizations";
import {
  getPlatformAccess,
  listPlatformAdmins,
  type PlatformAdmin,
} from "@/lib/platformAdmin";
import { daysUntil, expiresSoon } from "@/lib/platformInsights";
import {
  CHIP_TONES,
  PLATFORM_ROLE_LABELS,
  PLATFORM_ROLE_TONES,
} from "@/lib/platformView";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import { AdminRowActions, GrantAdminForm } from "../_components/AdminForms";
import RoleMatrix from "../_components/RoleMatrix";
import { RowsSkeleton } from "../_components/Skeleton";
import StatTile from "../_components/StatTile";

function AdminRow({
  admin,
  self,
  canManage,
  timeZone,
  now,
}: {
  admin: PlatformAdmin;
  self: boolean;
  canManage: boolean;
  timeZone: string;
  now: Date;
}) {
  // A bootstrap administrator keeps full access through .env, so a database
  // change would not take it away; the list offers none.
  const actionable = canManage && !self && !admin.bootstrap;
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {admin.full_name}
          </span>
          {self ? <span className={CHIP_TONES.violet}>Bạn</span> : null}
          {admin.roles.map((role) => (
            <span
              key={role}
              className={CHIP_TONES[PLATFORM_ROLE_TONES[role] ?? "slate"]}
            >
              {PLATFORM_ROLE_LABELS[role] ?? role}
            </span>
          ))}
          {admin.bootstrap ? (
            <span className={CHIP_TONES.slate}>Từ biến môi trường</span>
          ) : null}
        </div>
        <p className={mutedText}>
          {admin.email}
          {admin.granted_at
            ? ` · cấp ngày ${formatDate(admin.granted_at, timeZone)}`
            : ""}
          {admin.last_login_at
            ? ` · đăng nhập ${formatDate(admin.last_login_at, timeZone)}`
            : " · chưa đăng nhập"}
        </p>
        {admin.expires_at ? (
          <p
            className={`text-sm ${
              expiresSoon(admin.expires_at, now)
                ? "font-semibold text-amber-700 dark:text-amber-400"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            Hết hạn {formatDate(admin.expires_at, timeZone)} (còn{" "}
            {Math.max(0, daysUntil(admin.expires_at, now))} ngày)
          </p>
        ) : null}
      </div>
      {actionable ? (
        <AdminRowActions
          userId={admin.user_id}
          name={admin.full_name}
          role={
            admin.roles.includes("platform_admin")
              ? "platform_admin"
              : "platform_moderator"
          }
        />
      ) : null}
    </div>
  );
}

async function AdminsArea() {
  const [access, me, timeZone] = await Promise.all([
    getPlatformAccess(),
    getCurrentUser(),
    viewerTimeZone(),
  ]);
  if (!access?.permissions.includes("platform.admins.read")) {
    return (
      <EmptyState
        title="Không có quyền quản trị"
        description="Tài khoản của bạn không thể xem hoặc quản lý quản trị viên nền tảng."
      />
    );
  }
  const admins = await listPlatformAdmins();
  if (admins === null) {
    return (
      <EmptyState
        title="Không tải được danh sách quản trị viên"
        description="Hãy thử tải lại trang."
        tone="violet"
      />
    );
  }
  const canManage = access.permissions.includes("platform.admins.manage");
  const now = new Date();
  const count = (role: string) =>
    admins.filter((admin) => admin.roles.includes(role)).length;
  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-3 sm:grid-cols-3">
        <StatTile
          label="Quản trị viên"
          value={count("platform_admin")}
          icon={FiShield}
          tone="indigo"
        />
        <StatTile
          label="Kiểm duyệt viên"
          value={count("platform_moderator")}
          icon={FiCheckCircle}
          tone="sky"
        />
        <StatTile
          label="Từ biến môi trường"
          value={admins.filter((admin) => admin.bootstrap).length}
          icon={FiServer}
          tone="violet"
        />
      </section>
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <section
          className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
        >
          {admins.length === 0 ? (
            <EmptyState
              title="Chưa có quản trị viên"
              description="Hãy cấp quyền cho một tài khoản."
            />
          ) : (
            admins.map((admin) => (
              <AdminRow
                key={admin.user_id}
                admin={admin}
                self={admin.user_id === me?.id}
                canManage={canManage}
                timeZone={timeZone}
                now={now}
              />
            ))
          )}
        </section>
        <div className="flex flex-col gap-4">
          {canManage ? (
            <aside className={`${panel} h-fit p-4`}>
              <h2 className="mb-4 font-bold text-slate-900 dark:text-slate-100">
                Cấp quyền quản trị
              </h2>
              <GrantAdminForm />
            </aside>
          ) : null}
          <RoleMatrix />
        </div>
      </div>
    </div>
  );
}

export default function PlatformAdminsPage() {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <AdminsArea />
    </Suspense>
  );
}
