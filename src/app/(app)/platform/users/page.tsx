import Link from "next/link";
import { Suspense } from "react";
import { FiFilter } from "react-icons/fi";
import EmptyState from "@/app/_components/EmptyState";
import PageLinks from "@/app/_components/organizations/PageLinks";
import {
  inputField,
  mutedText,
  panel,
  primaryButton,
} from "@/app/_components/ui";
import { formatDate } from "@/lib/organizations";
import { PAGE_SIZE } from "@/lib/pagination";
import { getPlatformAccess } from "@/lib/platformAdmin";
import { listPlatformUsers, type PlatformUser } from "@/lib/platformData";
import {
  formatCount,
  sortParam,
  USER_STATUS_LABELS,
  USER_STATUS_TONES,
} from "@/lib/platformInsights";
import { CHIP_TONES, PLATFORM_ROLE_LABELS } from "@/lib/platformView";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import LiveSearchInput from "../_components/LiveSearchInput";
import { RowsSkeleton } from "../_components/Skeleton";
import SortHeader from "../_components/SortHeader";

const PATH = "/platform/users";
const SORTS = ["created_at", "name", "last_login_at"];

function text(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

function StatusChips({ user }: { user: PlatformUser }) {
  return (
    <span className="flex flex-wrap gap-1">
      {user.status !== "active" ? (
        <span className={CHIP_TONES[USER_STATUS_TONES[user.status] ?? "slate"]}>
          {USER_STATUS_LABELS[user.status] ?? user.status}
        </span>
      ) : null}
      {user.email_verified ? null : (
        <span className={CHIP_TONES.amber}>Chưa xác minh email</span>
      )}
      {user.platform_roles.map((role) => (
        <span key={role} className={CHIP_TONES.indigo}>
          {PLATFORM_ROLE_LABELS[role] ?? role}
        </span>
      ))}
    </span>
  );
}

async function UserList({ searchParams }: PageProps<"/platform/users">) {
  const access = await getPlatformAccess();
  if (!access?.permissions.includes("platform.users.read")) {
    return (
      <EmptyState
        title="Không có quyền"
        description="Tài khoản của bạn không xem được danh sách người dùng."
      />
    );
  }
  const query = await searchParams;
  const params = new URLSearchParams();
  const q = text(query.q);
  if (q) params.set("q", q);
  const state = text(query.state);
  if (["active", "suspended", "deleted"].includes(state))
    params.set("state", state);
  const sort = {
    sort: sortParam(text(query.sort), SORTS, "created_at"),
    dir: text(query.dir) === "asc" ? ("asc" as const) : ("desc" as const),
  };
  if (text(query.sort)) {
    params.set("sort", sort.sort);
    params.set("dir", sort.dir);
  }
  const page = Math.max(1, Number(text(query.page)) || 1);
  const fetchParams = new URLSearchParams(params);
  fetchParams.set("limit", String(PAGE_SIZE));
  fetchParams.set("offset", String((page - 1) * PAGE_SIZE));
  const [result, timeZone] = await Promise.all([
    listPlatformUsers(fetchParams),
    viewerTimeZone(),
  ]);
  const header = { current: sort, path: PATH, params };

  return (
    <div className="flex flex-col gap-4">
      <form action={PATH} className="flex flex-col gap-2 sm:flex-row">
        <LiveSearchInput
          label="Tìm tài khoản"
          defaultValue={q}
          placeholder="Họ tên, email hoặc số điện thoại"
          className="sm:flex-1"
        />
        <select
          name="state"
          defaultValue={state || "all"}
          aria-label="Trạng thái"
          className={inputField}
        >
          <option value="all">Mọi trạng thái</option>
          {Object.entries(USER_STATUS_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <button type="submit" className={primaryButton}>
          <FiFilter aria-hidden="true" /> Lọc
        </button>
      </form>
      {result === null ? (
        <EmptyState
          title="Không tải được danh sách người dùng"
          description="Hãy thử tải lại trang."
          tone="violet"
        />
      ) : result.items.length === 0 ? (
        <EmptyState
          title="Không có tài khoản phù hợp"
          description="Hãy đổi từ khóa hoặc bộ lọc."
        />
      ) : (
        <>
          <p className={mutedText}>{formatCount(result.total)} tài khoản</p>
          <ul
            className={`${panel} divide-y divide-slate-200 md:hidden dark:divide-slate-800`}
          >
            {result.items.map((user) => (
              <li key={user.id}>
                <Link
                  href={`${PATH}/${user.id}`}
                  className="flex flex-col gap-1.5 p-4 hover:bg-violet-50 dark:hover:bg-violet-950/40"
                >
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {user.full_name}
                  </span>
                  <span className={mutedText}>{user.email}</span>
                  <StatusChips user={user} />
                </Link>
              </li>
            ))}
          </ul>
          <div className={`${panel} hidden overflow-x-auto md:block`}>
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <SortHeader label="Tài khoản" column="name" {...header} />
                  <th
                    scope="col"
                    className="px-3 py-2.5 text-left font-semibold"
                  >
                    Trạng thái
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2.5 text-right font-semibold"
                  >
                    Tổ chức
                  </th>
                  <SortHeader
                    label="Đăng nhập cuối"
                    column="last_login_at"
                    align="right"
                    {...header}
                  />
                  <SortHeader
                    label="Ngày tạo"
                    column="created_at"
                    align="right"
                    {...header}
                  />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {result.items.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-violet-50 dark:hover:bg-violet-950/40"
                  >
                    <td className="max-w-80 px-3 py-2.5">
                      <Link
                        href={`${PATH}/${user.id}`}
                        className="block truncate font-semibold text-slate-900 hover:text-violet-700 dark:text-slate-100 dark:hover:text-violet-400"
                      >
                        {user.full_name}
                      </Link>
                      <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                        {user.email}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusChips user={user} />
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {formatCount(user.organization_count)}
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {user.last_login_at
                        ? formatDate(user.last_login_at, timeZone)
                        : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {formatDate(user.created_at, timeZone)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PageLinks
            path={`${PATH}${params.size ? `?${params}` : ""}`}
            offset={(page - 1) * PAGE_SIZE}
            total={result.total}
          />
        </>
      )}
    </div>
  );
}

export default function PlatformUsersPage(props: PageProps<"/platform/users">) {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <UserList {...props} />
    </Suspense>
  );
}
