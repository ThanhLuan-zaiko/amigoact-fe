import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FiArrowLeft, FiExternalLink, FiLock, FiUnlock } from "react-icons/fi";
import { suspendUser, unsuspendUser } from "@/app/_actions/platformExtra";
import EmptyState from "@/app/_components/EmptyState";
import { mutedText, panel } from "@/app/_components/ui";
import { formatDateTime } from "@/lib/activities";
import { LOCK_REASONS } from "@/lib/platformActions";
import { getPlatformAccess } from "@/lib/platformAdmin";
import { getPlatformUser } from "@/lib/platformData";
import {
  ACCOUNT_TYPE_LABELS,
  formatCount,
  USER_STATUS_LABELS,
  USER_STATUS_TONES,
} from "@/lib/platformInsights";
import {
  CHIP_TONES,
  ORG_STATE_LABELS,
  type OrgState,
  PLATFORM_ROLE_LABELS,
} from "@/lib/platformView";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import ModerationAction from "../../_components/ModerationAction";
import { RowsSkeleton } from "../../_components/Skeleton";

function Row({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="grid gap-1 py-2 sm:grid-cols-[12rem_1fr]">
      <dt className={mutedText}>{label}</dt>
      <dd className="break-words text-slate-900 dark:text-slate-100">
        {value ?? "—"}
      </dd>
    </div>
  );
}

async function UserDetail({ params }: PageProps<"/platform/users/[id]">) {
  const { id } = await params;
  const [user, access, timeZone] = await Promise.all([
    getPlatformUser(id),
    getPlatformAccess(),
    viewerTimeZone(),
  ]);
  const permissions = access?.permissions ?? [];
  if (!permissions.includes("platform.users.read")) {
    return (
      <EmptyState
        title="Không có quyền"
        description="Tài khoản của bạn không xem được tài khoản người dùng."
      />
    );
  }
  if (!user) notFound();
  const when = (value: string | null) =>
    value ? formatDateTime(value, timeZone) : "—";
  const canLock =
    permissions.includes("platform.users.suspend") && user.status !== "deleted";
  const staff = user.platform_roles.length > 0;
  const canAudit = permissions.includes("platform.audit.read");

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/platform/users"
        className="inline-flex items-center gap-2 self-start text-sm font-semibold text-violet-700 hover:underline dark:text-violet-400"
      >
        <FiArrowLeft aria-hidden="true" /> Danh sách người dùng
      </Link>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {user.full_name}
            </h2>
            <span
              className={CHIP_TONES[USER_STATUS_TONES[user.status] ?? "slate"]}
            >
              {USER_STATUS_LABELS[user.status] ?? user.status}
            </span>
            {user.platform_roles.map((role) => (
              <span key={role} className={CHIP_TONES.indigo}>
                {PLATFORM_ROLE_LABELS[role] ?? role}
              </span>
            ))}
          </div>
          {user.profile_visibility === "public" && user.status === "active" ? (
            <Link
              href={`/users/${user.id}`}
              className="inline-flex items-center gap-2 self-start text-sm font-semibold text-violet-700 hover:underline dark:text-violet-400"
            >
              <FiExternalLink aria-hidden="true" /> Xem hồ sơ công khai
            </Link>
          ) : null}
          <dl className="divide-y divide-slate-200 dark:divide-slate-800">
            <Row
              label="Email"
              value={`${user.email}${user.email_verified ? "" : " (chưa xác minh)"}`}
            />
            <Row label="Điện thoại" value={user.phone} />
            <Row
              label="Loại tài khoản"
              value={
                ACCOUNT_TYPE_LABELS[user.account_type] ?? user.account_type
              }
            />
            <Row
              label="Hồ sơ"
              value={
                user.profile_visibility === "public" ? "Công khai" : "Riêng tư"
              }
            />
            <Row label="Ngày tạo" value={when(user.created_at)} />
            <Row label="Đăng nhập cuối" value={when(user.last_login_at)} />
            <Row label="Hoạt động cuối" value={when(user.last_seen_at)} />
            <Row
              label="Phiên đăng nhập còn hiệu lực"
              value={formatCount(user.active_sessions)}
            />
            <Row
              label="Báo cáo đã gửi"
              value={formatCount(user.reports_filed)}
            />
          </dl>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Tổ chức ({user.memberships.length})
          </h3>
          {user.memberships.length === 0 ? (
            <p className={mutedText}>Chưa tham gia tổ chức nào.</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {user.memberships.map((item) => (
                <li
                  key={item.org_id}
                  className="flex flex-wrap items-center gap-2 py-2"
                >
                  <Link
                    href={`/platform/organizations/${item.org_id}`}
                    className="font-semibold text-slate-900 hover:text-violet-700 dark:text-slate-100 dark:hover:text-violet-400"
                  >
                    {item.name}
                  </Link>
                  {item.is_owner ? (
                    <span className={CHIP_TONES.violet}>Chủ sở hữu</span>
                  ) : null}
                  {item.org_status !== "active" ? (
                    <span className={CHIP_TONES.amber}>
                      {ORG_STATE_LABELS[item.org_status as OrgState] ??
                        item.org_status}
                    </span>
                  ) : null}
                  {item.member_status && item.member_status !== "active" ? (
                    <span className={CHIP_TONES.slate}>
                      {item.member_status}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className="flex flex-col gap-4">
          <aside className={`${panel} flex h-fit flex-col gap-3 p-4`}>
            <h2 className="font-bold text-slate-900 dark:text-slate-100">
              Hành động
            </h2>
            {!canLock ? (
              <p className={mutedText}>
                Tài khoản của bạn không khóa được tài khoản người dùng.
              </p>
            ) : user.status === "suspended" ? (
              <ModerationAction
                label="Mở khóa tài khoản"
                icon={<FiUnlock />}
                title="Mở khóa tài khoản"
                confirmLabel="Mở khóa"
                textLabel="Ghi chú"
                action={unsuspendUser.bind(null, user.id)}
              >
                Người này đăng nhập lại được. Các phiên cũ đã bị thu hồi lúc
                khóa.
              </ModerationAction>
            ) : staff ? (
              <p className={mutedText}>
                Người này đang có quyền quản trị nền tảng. Hãy thu hồi quyền
                trước khi khóa.
              </p>
            ) : (
              <ModerationAction
                label="Khóa tài khoản"
                icon={<FiLock />}
                title="Khóa tài khoản"
                confirmLabel="Khóa"
                textLabel="Lý do"
                requireText
                danger
                typeToConfirm={user.email}
                presets={LOCK_REASONS}
                action={suspendUser.bind(null, user.id)}
              >
                Mọi phiên đăng nhập bị thu hồi ngay. Tổ chức người này sở hữu
                vẫn hoạt động.
              </ModerationAction>
            )}
          </aside>
          {canAudit ? (
            <Link
              href={`/platform/audit-logs?actor_id=${user.id}`}
              className="text-sm font-semibold text-violet-700 hover:underline dark:text-violet-400"
            >
              Xem thao tác do người này thực hiện
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function PlatformUserPage(
  props: PageProps<"/platform/users/[id]">,
) {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <UserDetail {...props} />
    </Suspense>
  );
}
