import Link from "next/link";
import { Suspense } from "react";
import EmptyState from "@/app/_components/EmptyState";
import PageLinks from "@/app/_components/organizations/PageLinks";
import {
  mutedText,
  panel,
  segmentIdle,
  segmentItem,
  segmentList,
} from "@/app/_components/ui";
import { DOMAIN_ACTIVE_BOX, DOMAIN_TEXT } from "@/lib/domainPalette";
import { PAGE_SIZE } from "@/lib/pagination";
import { getPlatformAccess } from "@/lib/platformAdmin";
import { listPlatformReports } from "@/lib/platformData";
import {
  formatCount,
  REPORT_STATUS_LABELS,
  REPORT_TARGET_LABELS,
} from "@/lib/platformInsights";
import { CHIP_TONES } from "@/lib/platformView";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import ReportRow from "../_components/ReportRow";
import { RowsSkeleton } from "../_components/Skeleton";

const PATH = "/platform/reports";
const STATES = ["open", "resolved", "dismissed", "all"] as const;
const UUID = /^[0-9a-f-]{36}$/i;

async function ReportQueue({ searchParams }: PageProps<"/platform/reports">) {
  const access = await getPlatformAccess();
  const permissions = access?.permissions ?? [];
  if (!permissions.includes("platform.reports.read")) {
    return (
      <EmptyState
        title="Không có quyền"
        description="Tài khoản của bạn không xem được báo cáo vi phạm."
      />
    );
  }
  const query = await searchParams;
  const raw = typeof query.state === "string" ? query.state : "open";
  const state = (STATES as readonly string[]).includes(raw) ? raw : "open";
  const orgId =
    typeof query.org_id === "string" && UUID.test(query.org_id)
      ? query.org_id
      : null;
  const page = Math.max(
    1,
    Number(typeof query.page === "string" ? query.page : "") || 1,
  );
  const rawType =
    typeof query.target_type === "string" ? query.target_type : "";
  const targetType = rawType in REPORT_TARGET_LABELS ? rawType : null;
  const params = new URLSearchParams({ state });
  if (targetType) params.set("target_type", targetType);
  if (orgId) params.set("org_id", orgId);
  const fetchParams = new URLSearchParams(params);
  fetchParams.set("limit", String(PAGE_SIZE));
  fetchParams.set("offset", String((page - 1) * PAGE_SIZE));
  const [result, timeZone] = await Promise.all([
    listPlatformReports(fetchParams),
    viewerTimeZone(),
  ]);
  const canManage = permissions.includes("platform.reports.manage");
  const active = `${DOMAIN_ACTIVE_BOX.violet} ${DOMAIN_TEXT.violet}`;

  return (
    <div className="flex flex-col gap-4">
      <nav className={segmentList} aria-label="Trạng thái báo cáo">
        {STATES.map((value) => {
          const next = new URLSearchParams(params);
          next.set("state", value);
          return (
            <Link
              key={value}
              href={`${PATH}?${next}`}
              aria-current={value === state ? "page" : undefined}
              className={`${segmentItem} ${value === state ? active : segmentIdle}`}
            >
              {value === "all" ? "Tất cả" : REPORT_STATUS_LABELS[value]}
            </Link>
          );
        })}
      </nav>
      <nav className={segmentList} aria-label="Loại nội dung bị báo cáo">
        {[
          ["", "Mọi loại"] as [string, string],
          ...Object.entries(REPORT_TARGET_LABELS),
        ].map(([value, label]) => {
          const next = new URLSearchParams(params);
          if (value) next.set("target_type", value);
          else next.delete("target_type");
          const current = (targetType ?? "") === value;
          return (
            <Link
              key={value || "all"}
              href={`${PATH}?${next}`}
              aria-current={current ? "page" : undefined}
              className={`${segmentItem} ${current ? active : segmentIdle}`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      {orgId ? (
        <Link
          href={`${PATH}?state=${state}`}
          className={`${CHIP_TONES.violet} self-start hover:underline`}
        >
          Chỉ báo cáo của một tổ chức · bỏ lọc
        </Link>
      ) : null}
      {result === null ? (
        <EmptyState
          title="Không tải được báo cáo"
          description="Hãy thử tải lại trang."
          tone="violet"
        />
      ) : result.items.length === 0 ? (
        <EmptyState
          title={
            state === "open"
              ? "Không có báo cáo nào đang chờ"
              : "Không có báo cáo phù hợp"
          }
          description={
            state === "open"
              ? "Hàng đợi trống. Báo cáo mới sẽ hiện ở đây ngay khi được gửi."
              : "Hãy chọn trạng thái khác."
          }
        />
      ) : (
        <>
          <p className={mutedText}>
            {formatCount(result.total)} báo cáo
            {state === "open" ? ", cũ nhất trước" : ""}
          </p>
          <ul
            className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
          >
            {result.items.map((report) => (
              <ReportRow
                key={report.id}
                report={report}
                timeZone={timeZone}
                canManage={canManage}
              />
            ))}
          </ul>
          <PageLinks
            path={`${PATH}?${params}`}
            offset={(page - 1) * PAGE_SIZE}
            total={result.total}
          />
        </>
      )}
    </div>
  );
}

export default function PlatformReportsPage(
  props: PageProps<"/platform/reports">,
) {
  return (
    <Suspense fallback={<RowsSkeleton />}>
      <ReportQueue {...props} />
    </Suspense>
  );
}
