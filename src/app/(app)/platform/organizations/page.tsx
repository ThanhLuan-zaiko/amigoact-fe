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
} from "@/app/_components/ui";
import { ORG_TYPE_LABELS, type OrgType } from "@/lib/organizations";
import { PAGE_SIZE as PAGE } from "@/lib/pagination";
import { listPlatformOrganizations } from "@/lib/platformAdmin";
import {
  CHIP_TONES,
  LEGAL_LABELS,
  LEGAL_TONES,
  ORG_STATE_LABELS,
  ORG_STATE_TONES,
  orgState,
  orgVisibility,
  VISIBILITY_LABELS,
  VISIBILITY_TONES,
} from "@/lib/platformView";
import OrganizationQuickFilters from "../_components/OrganizationQuickFilters";

function text(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

function Select({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value: string;
  options: [string, string][];
}) {
  return (
    <select
      name={name}
      aria-label={label}
      defaultValue={value || "all"}
      className={inputField}
    >
      {options.map(([key, title]) => (
        <option key={key} value={key}>
          {title}
        </option>
      ))}
    </select>
  );
}

async function OrganizationList({
  searchParams,
}: PageProps<"/platform/organizations">) {
  const query = await searchParams;
  const params = new URLSearchParams();
  for (const key of ["q", "state", "legal_status", "visibility"]) {
    const value = text(query[key]);
    if (value && value !== "all") params.set(key, value);
  }
  const page = Math.max(1, Number(text(query.page)) || 1);
  const fetchParams = new URLSearchParams(params);
  fetchParams.set("limit", String(PAGE));
  fetchParams.set("offset", String((page - 1) * PAGE));
  const result = await listPlatformOrganizations(fetchParams);
  // The detail page links back to this exact list, page included.
  const from = new URLSearchParams(params);
  if (page > 1) from.set("page", String(page));

  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={null}>
        <OrganizationQuickFilters current={params} />
      </Suspense>
      <form
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_repeat(3,auto)_auto]"
        action="/platform/organizations"
      >
        <input
          type="search"
          name="q"
          aria-label="Tìm tổ chức"
          defaultValue={text(query.q)}
          placeholder="Tên, đường dẫn hoặc chủ sở hữu"
          className={`${inputField} sm:col-span-2 lg:col-span-1`}
        />
        <Select
          name="state"
          label="Trạng thái"
          value={params.get("state") ?? ""}
          options={[
            ["all", "Mọi trạng thái"],
            ["active", ORG_STATE_LABELS.active],
            ["suspended", ORG_STATE_LABELS.suspended],
            ["deleted", ORG_STATE_LABELS.deleted],
          ]}
        />
        <Select
          name="legal_status"
          label="Pháp lý"
          value={params.get("legal_status") ?? ""}
          options={[
            ["all", "Mọi pháp lý"],
            ["none", LEGAL_LABELS.none],
            ["pending", LEGAL_LABELS.pending],
            ["verified", LEGAL_LABELS.verified],
          ]}
        />
        <Select
          name="visibility"
          label="Hiển thị"
          value={params.get("visibility") ?? ""}
          options={[
            ["all", "Mọi hiển thị"],
            ["public", VISIBILITY_LABELS.public],
            ["hidden", VISIBILITY_LABELS.hidden],
            ["unlisted", VISIBILITY_LABELS.unlisted],
          ]}
        />
        <button type="submit" className={primaryButton}>
          <FiSearch aria-hidden="true" /> Lọc
        </button>
      </form>
      {result === null ? (
        <EmptyState
          title="Không tải được danh sách tổ chức"
          description="Hãy thử tải lại trang."
          tone="violet"
        />
      ) : result.items.length === 0 ? (
        <EmptyState
          title="Không có tổ chức phù hợp"
          description="Hãy đổi bộ lọc hoặc từ khóa."
        />
      ) : (
        <>
          <p className={mutedText}>
            {result.total.toLocaleString("vi-VN")} tổ chức
          </p>
          <ul
            className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
          >
            {result.items.map((org) => {
              const state = orgState(org);
              const visibility = orgVisibility(org);
              return (
                <li key={org.id}>
                  <Link
                    href={`/platform/organizations/${org.id}${from.size ? `?from=${encodeURIComponent(from.toString())}` : ""}`}
                    className="flex flex-col gap-2 p-4 transition-colors hover:bg-violet-50 dark:hover:bg-violet-950/40"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {org.name}
                      </span>
                      <span className={CHIP_TONES.slate}>
                        {ORG_TYPE_LABELS[org.org_type as OrgType] ??
                          org.org_type}
                      </span>
                      {state !== "active" ? (
                        <span className={CHIP_TONES[ORG_STATE_TONES[state]]}>
                          {ORG_STATE_LABELS[state]}
                        </span>
                      ) : null}
                      <span
                        className={
                          CHIP_TONES[LEGAL_TONES[org.legal_status] ?? "slate"]
                        }
                      >
                        {LEGAL_LABELS[org.legal_status] ?? org.legal_status}
                      </span>
                      {visibility !== "public" ? (
                        <span
                          className={CHIP_TONES[VISIBILITY_TONES[visibility]]}
                        >
                          {VISIBILITY_LABELS[visibility]}
                        </span>
                      ) : null}
                    </div>
                    <p className={mutedText}>
                      /{org.slug} · {org.owner_name} · {org.member_count} thành
                      viên · {org.activity_count} hoạt động
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
          <PageLinks
            path={`/platform/organizations${params.size ? `?${params}` : ""}`}
            offset={(page - 1) * PAGE}
            total={result.total}
          />
        </>
      )}
    </div>
  );
}

export default function PlatformOrganizationsPage(
  props: PageProps<"/platform/organizations">,
) {
  return (
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <OrganizationList {...props} />
    </Suspense>
  );
}
