import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FiCompass, FiUsers } from "react-icons/fi";
import DonutChart from "@/app/_components/charts/DonutChart";
import VerticalBarChart from "@/app/_components/charts/VerticalBarChart";
import EmptyState from "@/app/_components/EmptyState";
import JoinedOrganizationCard from "@/app/_components/organizations/JoinedOrganizationCard";
import PageHeader from "@/app/_components/PageHeader";
import { mutedText, panel } from "@/app/_components/ui";
import { getMyOrganizations } from "@/lib/organizationApi";
import { memberBars, orgTypeSlices } from "@/lib/summaryCharts";

export const metadata: Metadata = { title: "Tổ chức đã tham gia | AmigoACT" };

// Organizations the viewer joined as a member. Owned organizations stay on
// their own page, so they are out of this list.
async function JoinedOrganizations() {
  const mine = await getMyOrganizations();
  const joined = mine.filter(
    ({ role, status }) => role !== "owner" && status === "active",
  );

  if (joined.length === 0) {
    return (
      <EmptyState
        title="Bạn chưa tham gia tổ chức nào"
        description="Khám phá các tổ chức ở trang chủ và tham gia để nhận hoạt động mới."
        icon={FiUsers}
        tone="indigo"
      />
    );
  }
  return (
    <section className="flex min-w-0 flex-col gap-4">
      <div className="grid gap-3 lg:grid-cols-2">
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Thành viên theo tổ chức
          </h2>
          <VerticalBarChart
            items={memberBars(joined)}
            description="Số thành viên ở từng tổ chức bạn tham gia"
          />
        </div>
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Loại hình tổ chức
          </h2>
          <DonutChart
            items={orgTypeSlices(joined)}
            totalLabel="Tổ chức"
            description="Tổ chức bạn tham gia theo loại hình"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        {joined.map((organization) => (
          <JoinedOrganizationCard
            key={organization.id}
            organization={organization}
          />
        ))}
      </div>
    </section>
  );
}

export default function JoinedOrganizationsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tổ chức đã tham gia"
        description="Các tổ chức bạn là thành viên."
        icon={FiUsers}
        tone="indigo"
        backHref="/organizations"
        actions={
          <>
            <Link
              href="/organizations"
              aria-label="Tổ chức của tôi"
              title="Tổ chức của tôi"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-semibold transition-colors hover:border-teal-700 hover:text-teal-700 dark:border-slate-800 dark:hover:border-teal-400 dark:hover:text-teal-400"
            >
              <FiUsers aria-hidden="true" />
              <span className="hidden sm:inline">Tổ chức của tôi</span>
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
          </>
        }
      />
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <JoinedOrganizations />
      </Suspense>
    </div>
  );
}
