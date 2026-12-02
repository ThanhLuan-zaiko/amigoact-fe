import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  FiCompass,
  FiFileText,
  FiPlus,
  FiTrash2,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";
import StackedBarChart from "@/app/_components/charts/StackedBarChart";
import VerticalBarChart from "@/app/_components/charts/VerticalBarChart";
import { MY_ORGANIZATION_EVENTS } from "@/lib/liveEvents";
import { getMyOrganizations } from "@/lib/organizationApi";
import { MAX_OWNED_ORGANIZATIONS } from "@/lib/organizations";
import { ME } from "@/lib/realtime";
import { memberBars, ownedOrgGroups } from "@/lib/summaryCharts";
import EmptyState from "../../_components/EmptyState";
import OwnedOrganizationCard from "../../_components/organizations/OwnedOrganizationCard";
import PageHeader from "../../_components/PageHeader";
import LiveRefresh from "../../_components/realtime/LiveRefresh";
import { mutedText, panel, primaryButton } from "../../_components/ui";

export const metadata: Metadata = { title: "Tổ chức của tôi | AmigoACT" };

// Only organizations the viewer owns. Finding other organizations is the home
// page's job (the "Tổ chức" tab).
async function OwnedOrganizations() {
  const mine = await getMyOrganizations();
  const owned = mine.filter(({ role }) => role === "owner");

  if (owned.length === 0) {
    return (
      <EmptyState
        title="Bạn chưa sở hữu tổ chức nào"
        description="Tạo tổ chức của riêng bạn, hoặc khám phá các tổ chức khác ở trang chủ."
        icon={FiUsers}
        tone="indigo"
      />
    );
  }
  const bars = memberBars(owned);
  const orgGroups = ownedOrgGroups(owned, MAX_OWNED_ORGANIZATIONS);
  return (
    <section className="flex min-w-0 flex-col gap-4">
      <div className="grid gap-3 lg:grid-cols-2">
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Thành viên theo tổ chức
          </h2>
          <VerticalBarChart
            items={bars}
            description="Số thành viên ở từng tổ chức bạn sở hữu"
          />
        </div>
        <div
          className={`${panel} flex flex-col justify-between gap-4 p-4 sm:p-6`}
        >
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Hạn mức & hình thức tham gia
          </h2>
          <StackedBarChart
            groups={orgGroups}
            description="Hạn mức tổ chức đã tạo và phân loại hình thức tham gia"
          />
        </div>
      </div>
      <p className={mutedText}>
        {owned.length}/{MAX_OWNED_ORGANIZATIONS} tổ chức
      </p>
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        {owned.map((organization) => (
          <OwnedOrganizationCard
            key={organization.id}
            organization={organization}
          />
        ))}
      </div>
    </section>
  );
}

export default function OrganizationsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tổ chức của tôi"
        description="Các tổ chức bạn sở hữu và quản lý."
        icon={FiUsers}
        tone="indigo"
        backHref="/"
        actions={
          <>
            <Link
              href="/drafts"
              aria-label="Bản nháp"
              title="Bản nháp"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-semibold transition-colors hover:border-teal-700 hover:text-teal-700 dark:border-slate-800 dark:hover:border-teal-400 dark:hover:text-teal-400"
            >
              <FiFileText aria-hidden="true" />
              <span className="hidden sm:inline">Bản nháp</span>
            </Link>
            <Link
              href="/organizations/joined"
              aria-label="Tổ chức đã tham gia"
              title="Tổ chức đã tham gia"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-semibold transition-colors hover:border-teal-700 hover:text-teal-700 dark:border-slate-800 dark:hover:border-teal-400 dark:hover:text-teal-400"
            >
              <FiUserCheck aria-hidden="true" />
              <span className="hidden sm:inline">Đã tham gia</span>
            </Link>
            <Link
              href="/?tab=orgs"
              aria-label="Khám phá tổ chức"
              title="Khám phá tổ chức"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-semibold transition-colors hover:border-teal-700 hover:text-teal-700 dark:border-slate-800 dark:hover:border-teal-400 dark:hover:text-teal-400"
            >
              <FiCompass aria-hidden="true" />
              <span className="hidden sm:inline">Khám phá</span>
            </Link>
            <Link
              href="/trash"
              aria-label="Tổ chức đã xóa"
              title="Tổ chức đã xóa"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-semibold transition-colors hover:border-teal-700 hover:text-teal-700 dark:border-slate-800 dark:hover:border-teal-400 dark:hover:text-teal-400"
            >
              <FiTrash2 aria-hidden="true" />
              <span className="hidden sm:inline">Tổ chức đã xóa</span>
            </Link>
            <Link
              href="/organizations/new"
              aria-label="Tạo tổ chức"
              title="Tạo tổ chức"
              className={primaryButton}
            >
              <FiPlus aria-hidden="true" />
              <span className="hidden sm:inline">Tạo tổ chức</span>
            </Link>
          </>
        }
      />
      <LiveRefresh topic={ME} types={MY_ORGANIZATION_EVENTS} />
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <OwnedOrganizations />
      </Suspense>
    </div>
  );
}
