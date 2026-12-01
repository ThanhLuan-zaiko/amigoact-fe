import { Suspense } from "react";
import { FiCheckCircle, FiClock, FiEyeOff, FiSlash } from "react-icons/fi";
import DonutChart from "@/app/_components/charts/DonutChart";
import VerticalBarChart from "@/app/_components/charts/VerticalBarChart";
import EmptyState from "@/app/_components/EmptyState";
import { mutedText, panel } from "@/app/_components/ui";
import { getPlatformStats } from "@/lib/platformAdmin";
import { ORG_STATE_LABELS } from "@/lib/platformView";
import StatTile from "./_components/StatTile";

const LIST = "/platform/organizations";

async function PlatformStats() {
  const stats = await getPlatformStats();
  if (!stats) {
    return (
      <EmptyState
        title="Không tải được thống kê"
        description="Hãy thử tải lại trang."
        tone="violet"
      />
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3" aria-labelledby="queue-title">
        <h2
          id="queue-title"
          className="font-semibold text-slate-900 dark:text-slate-100"
        >
          Cần xử lý
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile
            label="Chờ xác minh"
            value={stats.verification_pending}
            icon={FiClock}
            tone="sky"
            href={`${LIST}?legal_status=pending`}
          />
          <StatTile
            label="Tổ chức bị đình chỉ"
            value={stats.organizations_suspended}
            icon={FiSlash}
            tone="amber"
            href={`${LIST}?state=suspended`}
          />
          <StatTile
            label="Bị nền tảng ẩn"
            value={stats.organizations_hidden}
            icon={FiEyeOff}
            tone="violet"
            href={`${LIST}?visibility=hidden`}
          />
          <StatTile
            label="Đã xác minh"
            value={stats.organizations_verified}
            icon={FiCheckCircle}
            tone="green"
            href={`${LIST}?legal_status=verified`}
          />
        </div>
      </section>
      <section className="grid gap-3 lg:grid-cols-2">
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Trạng thái tổ chức
          </h2>
          <DonutChart
            items={[
              {
                key: "active",
                label: ORG_STATE_LABELS.active,
                value: stats.organizations_active,
                tone: "indigo",
              },
              {
                key: "suspended",
                label: ORG_STATE_LABELS.suspended,
                value: stats.organizations_suspended,
                tone: "amber",
              },
              {
                key: "deleted",
                label: ORG_STATE_LABELS.deleted,
                value: stats.organizations_deleted,
                tone: "rose",
              },
            ]}
            totalLabel="Tổ chức"
            description="Số tổ chức theo trạng thái"
          />
          <p className={mutedText}>
            {stats.organizations_unlisted.toLocaleString("vi-VN")} tổ chức do
            chủ sở hữu tự tắt hiển thị công khai.
          </p>
        </div>
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Quy mô nền tảng
          </h2>
          <VerticalBarChart
            items={[
              {
                key: "users",
                label: "Người dùng",
                value: stats.users_total,
                tone: "teal",
              },
              {
                key: "organizations",
                label: "Tổ chức",
                value: stats.organizations_total,
                tone: "indigo",
              },
              {
                key: "activities",
                label: "Hoạt động",
                value: stats.activities_total,
                tone: "green",
              },
              {
                key: "posts",
                label: "Bài viết",
                value: stats.posts_total,
                tone: "sky",
              },
            ]}
            description="Quy mô nền tảng theo số lượng"
          />
        </div>
      </section>
    </div>
  );
}

export default function PlatformPage() {
  return (
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <PlatformStats />
    </Suspense>
  );
}
