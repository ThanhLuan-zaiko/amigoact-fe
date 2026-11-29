import Link from "next/link";
import { Suspense } from "react";
import { FiSearch } from "react-icons/fi";
import EmptyState from "@/app/_components/EmptyState";
import PageLinks from "@/app/_components/organizations/PageLinks";
import {
  inputField,
  mutedText,
  panel,
  primaryButton,
  tagChip,
} from "@/app/_components/ui";
import { listPlatformOrganizations } from "@/lib/platformAdmin";
import OrganizationSummary from "../_components/OrganizationSummary";

function text(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

async function OrganizationList({
  searchParams,
}: PageProps<"/platform/organizations">) {
  const query = await searchParams;
  const params = new URLSearchParams();
  for (const key of ["q", "state", "legal_status", "visibility"]) {
    const value = text(query[key]);
    if (value) params.set(key, value);
  }
  const page = Math.max(1, Number(text(query.page)) || 1);
  const fetchParams = new URLSearchParams(params);
  fetchParams.set("limit", "20");
  fetchParams.set("offset", String((page - 1) * 20));
  const result = await listPlatformOrganizations(fetchParams);

  return (
    <div className="flex flex-col gap-4">
      <form className="flex gap-2" action="/platform/organizations">
        <input
          type="search"
          name="q"
          defaultValue={text(query.q)}
          placeholder="Tìm theo tên, đường dẫn hoặc chủ sở hữu"
          className={inputField}
        />
        <select
          name="state"
          defaultValue={text(query.state) || "all"}
          className={inputField}
        >
          <option value="all">Mọi trạng thái</option>
          <option value="active">Hoạt động</option>
          <option value="suspended">Đình chỉ</option>
          <option value="deleted">Đã xóa</option>
        </select>
        <select
          name="legal_status"
          defaultValue={text(query.legal_status) || "all"}
          className={inputField}
        >
          <option value="all">Mọi pháp lý</option>
          <option value="none">Chưa xác minh</option>
          <option value="pending">Chờ xác minh</option>
          <option value="verified">Đã xác minh</option>
        </select>
        <select
          name="visibility"
          defaultValue={text(query.visibility) || "all"}
          className={inputField}
        >
          <option value="all">Mọi hiển thị</option>
          <option value="public">Công khai</option>
          <option value="hidden">Bị ẩn</option>
        </select>
        <button type="submit" className={primaryButton}>
          <FiSearch aria-hidden="true" /> Tìm
        </button>
      </form>
      {result.items.length === 0 ? (
        <EmptyState
          title="Không có tổ chức phù hợp"
          description="Hãy đổi bộ lọc hoặc từ khóa."
        />
      ) : (
        <ul
          className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
        >
          {result.items.map((org) => (
            <li key={org.id}>
              <Link
                href={`/platform/organizations/${org.id}`}
                className="flex flex-col gap-2 p-4 transition-colors hover:text-teal-700 dark:hover:text-teal-400"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {org.name}
                  </span>
                  <span className={tagChip}>{org.org_type}</span>
                  <span className={tagChip}>
                    {org.status === "suspended"
                      ? "Đình chỉ"
                      : org.deleted_at
                        ? "Đã xóa"
                        : "Hoạt động"}
                  </span>
                  <span className={tagChip}>
                    {org.legal_status === "verified"
                      ? "Đã xác minh"
                      : org.legal_status === "pending"
                        ? "Chờ xác minh"
                        : "Chưa xác minh"}
                  </span>
                  {org.platform_hidden || !org.listed_publicly ? (
                    <span className={tagChip}>Bị ẩn</span>
                  ) : null}
                </div>
                <p className={mutedText}>
                  /{org.slug} · {org.owner_name} · {org.member_count} thành viên
                  · {org.activity_count} hoạt động
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <PageLinks
        path={`/platform/organizations${params.size ? `?${params}` : ""}`}
        offset={(page - 1) * 20}
        total={result.total}
      />
    </div>
  );
}

export default function PlatformOrganizationsPage(
  props: PageProps<"/platform/organizations">,
) {
  return (
    <div className="flex flex-col gap-4">
      <Suspense>
        <OrganizationSummary />
      </Suspense>
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <OrganizationList {...props} />
      </Suspense>
    </div>
  );
}
