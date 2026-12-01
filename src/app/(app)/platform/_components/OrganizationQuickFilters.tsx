import Link from "next/link";
import { segmentIdle, segmentItem, segmentList } from "@/app/_components/ui";
import { DOMAIN_ACTIVE_BOX, DOMAIN_TEXT } from "@/lib/domainPalette";
import { getPlatformStats } from "@/lib/platformAdmin";

const active = `${DOMAIN_ACTIVE_BOX.violet} ${DOMAIN_TEXT.violet}`;

type Filter = { label: string; key?: string; value?: string; count?: number };

// One-tap queues above the organization list, with how many each holds.
export default async function OrganizationQuickFilters({
  current,
}: {
  current: URLSearchParams;
}) {
  const stats = await getPlatformStats();
  const filters: Filter[] = [
    { label: "Tất cả" },
    {
      label: "Chờ xác minh",
      key: "legal_status",
      value: "pending",
      count: stats?.verification_pending,
    },
    {
      label: "Đình chỉ",
      key: "state",
      value: "suspended",
      count: stats?.organizations_suspended,
    },
    {
      label: "Bị nền tảng ẩn",
      key: "visibility",
      value: "hidden",
      count: stats?.organizations_hidden,
    },
    {
      label: "Đã xóa",
      key: "state",
      value: "deleted",
      count: stats?.organizations_deleted,
    },
  ];
  const narrowed = ["q", "state", "legal_status", "visibility"].some((key) =>
    current.has(key),
  );
  return (
    <nav className={segmentList} aria-label="Lọc nhanh tổ chức">
      {filters.map((filter) => {
        const selected = filter.key
          ? current.get(filter.key) === filter.value &&
            [...current.keys()].filter((key) => key !== "page").length === 1
          : !narrowed;
        const href = filter.key
          ? `/platform/organizations?${filter.key}=${filter.value}`
          : "/platform/organizations";
        return (
          <Link
            key={filter.label}
            href={href}
            aria-current={selected ? "page" : undefined}
            className={`${segmentItem} ${selected ? active : segmentIdle}`}
          >
            {filter.label}
            {filter.count !== undefined ? (
              <span className="rounded-full bg-slate-100 px-2 text-xs dark:bg-slate-800">
                {filter.count.toLocaleString("vi-VN")}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
