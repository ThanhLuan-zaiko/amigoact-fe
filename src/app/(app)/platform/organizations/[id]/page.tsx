import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FiArrowLeft, FiExternalLink } from "react-icons/fi";
import { mutedText, panel } from "@/app/_components/ui";
import { formatDateTime } from "@/lib/activities";
import {
  JOIN_POLICY_LABELS,
  type JoinPolicy,
  ORG_TYPE_LABELS,
  type OrgType,
} from "@/lib/organizations";
import {
  getPlatformAccess,
  getPlatformOrganization,
} from "@/lib/platformAdmin";
import { recentAuditLogs } from "@/lib/platformData";
import {
  CHIP_TONES,
  formatHours,
  keepParams,
  LEGAL_LABELS,
  LEGAL_TONES,
  ORG_LIST_FILTERS,
  ORG_STATE_LABELS,
  ORG_STATE_TONES,
  orgState,
  orgVisibility,
  VISIBILITY_LABELS,
  VISIBILITY_TONES,
} from "@/lib/platformView";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import LegalChecklistCard from "../../_components/LegalChecklistCard";
import ModerationPanel from "../../_components/ModerationPanel";
import RecentActivity from "../../_components/RecentActivity";
import { RowsSkeleton } from "../../_components/Skeleton";

type Value = string | number | null | undefined;

// Zero is a real value; only missing text shows a dash.
function shown(value: Value): string {
  if (value === null || value === undefined) return "—";
  const text = String(value).trim();
  return text === "" ? "—" : text;
}

function Row({ label, value }: { label: string; value: Value }) {
  return (
    <div className="grid gap-1 py-2 sm:grid-cols-[12rem_1fr]">
      <dt className={mutedText}>{label}</dt>
      <dd className="break-words text-slate-900 dark:text-slate-100">
        {shown(value)}
      </dd>
    </div>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <h3 className="mt-5 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {children}
    </h3>
  );
}

async function OrganizationDetail({
  params,
  searchParams,
}: PageProps<"/platform/organizations/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [org, access, timeZone] = await Promise.all([
    getPlatformOrganization(id),
    getPlatformAccess(),
    viewerTimeZone(),
  ]);
  if (!org) {
    notFound();
  }
  const permissions = access?.permissions ?? [];
  const history = permissions.includes("platform.audit.read")
    ? await recentAuditLogs(8, org.id)
    : null;
  const from = typeof query.from === "string" ? query.from : undefined;
  const back = keepParams(from, ORG_LIST_FILTERS);
  const state = orgState(org);
  const visibility = orgVisibility(org);
  const when = (value: string | null | undefined) =>
    value ? formatDateTime(value, timeZone) : null;

  return (
    <div className="flex flex-col gap-4">
      <Link
        href={`/platform/organizations${back.size ? `?${back}` : ""}`}
        className="inline-flex items-center gap-2 self-start text-sm font-semibold text-violet-700 hover:underline dark:text-violet-400"
      >
        <FiArrowLeft aria-hidden="true" /> Danh sách tổ chức
      </Link>
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <section className={`${panel} p-4 sm:p-6`}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {org.name}
            </h2>
            <span className={CHIP_TONES[ORG_STATE_TONES[state]]}>
              {ORG_STATE_LABELS[state]}
            </span>
            <span
              className={CHIP_TONES[LEGAL_TONES[org.legal_status] ?? "slate"]}
            >
              {LEGAL_LABELS[org.legal_status] ?? org.legal_status}
            </span>
            {visibility !== "public" ? (
              <span className={CHIP_TONES[VISIBILITY_TONES[visibility]]}>
                {VISIBILITY_LABELS[visibility]}
              </span>
            ) : null}
          </div>
          <p className={`${mutedText} mt-1`}>
            /{org.slug} · {org.owner_name} · {org.owner_email}
          </p>
          {state === "active" ? (
            <Link
              href={`/org/${org.slug}`}
              className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:underline dark:text-violet-400"
            >
              <FiExternalLink aria-hidden="true" /> Xem trang tổ chức
            </Link>
          ) : null}

          <SectionTitle>Pháp lý</SectionTitle>
          <dl className="divide-y divide-slate-200 dark:divide-slate-800">
            <Row label="Tên pháp lý" value={org.legal_name} />
            <Row label="Mã số thuế" value={org.tax_code} />
            <Row label="Số giấy phép" value={org.license_number} />
            <Row label="Người đại diện" value={org.legal_rep_name} />
            <Row label="Chức vụ" value={org.legal_rep_position} />
            <Row label="Ngày xác minh" value={when(org.verified_at)} />
            <Row label="Người xác minh" value={org.verified_by_name} />
          </dl>

          <SectionTitle>Hồ sơ</SectionTitle>
          <dl className="divide-y divide-slate-200 dark:divide-slate-800">
            <Row
              label="Loại"
              value={ORG_TYPE_LABELS[org.org_type as OrgType] ?? org.org_type}
            />
            <Row
              label="Tham gia"
              value={
                org.join_policy
                  ? (JOIN_POLICY_LABELS[org.join_policy as JoinPolicy] ??
                    org.join_policy)
                  : null
              }
            />
            <Row label="Email" value={org.email} />
            <Row label="Điện thoại" value={org.phone} />
            <Row label="Website" value={org.website} />
            <Row
              label="Địa chỉ"
              value={[org.address, org.city].filter(Boolean).join(", ")}
            />
            <Row label="Ngày tạo" value={when(org.created_at)} />
            {org.deleted_at ? (
              <Row label="Ngày xóa" value={when(org.deleted_at)} />
            ) : null}
          </dl>

          <SectionTitle>Quy mô</SectionTitle>
          <dl className="divide-y divide-slate-200 dark:divide-slate-800">
            <Row label="Thành viên" value={org.member_count} />
            <Row
              label="Hoạt động"
              value={`${org.activity_count} (${org.open_activity_count ?? 0} đang mở)`}
            />
            <Row
              label="Giờ tình nguyện"
              value={formatHours(org.volunteer_hours)}
            />
          </dl>
          {org.description ? (
            <p className="mt-4 whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">
              {org.description}
            </p>
          ) : null}
        </section>
        <div className="flex flex-col gap-4">
          <ModerationPanel org={org} permissions={permissions} />
          <LegalChecklistCard
            checklist={org.deleted_at ? null : org.legal_checklist}
            openReports={org.open_reports ?? 0}
            orgId={org.id}
            canReadReports={permissions.includes("platform.reports.read")}
          />
          {history ? (
            <RecentActivity
              title="Lịch sử kiểm duyệt"
              logs={history.items}
              timeZone={timeZone}
              moreHref={`/platform/audit-logs?org_id=${org.id}`}
              sticky={false}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function PlatformOrganizationPage(
  props: PageProps<"/platform/organizations/[id]">,
) {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <OrganizationDetail {...props} />
    </Suspense>
  );
}
