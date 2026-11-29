import { FiClock, FiEyeOff, FiSlash, FiUsers } from "react-icons/fi";
import GaugeChart from "@/app/_components/charts/GaugeChart";
import StackedBarChart from "@/app/_components/charts/StackedBarChart";
import { panel } from "@/app/_components/ui";
import { getPlatformStats } from "@/lib/platformAdmin";
import StatTile from "./StatTile";

// Top KPI tiles, verification gauge, and status/visibility stacked bars for /platform/organizations.
export default async function OrganizationSummary() {
  const stats = await getPlatformStats();
  if (!stats) return null;
  const nonDeleted = Math.max(
    stats.organizations_total - stats.organizations_deleted,
    0,
  );
  const unverified = Math.max(
    nonDeleted - stats.organizations_verified - stats.verification_pending,
    0,
  );
  const visibleCount = Math.max(nonDeleted - stats.organizations_hidden, 0);
  return (
    <section className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Chờ xác minh"
          value={stats.verification_pending}
          icon={FiClock}
          tone="sky"
        />
        <StatTile
          label="Đang hoạt động"
          value={stats.organizations_active}
          icon={FiUsers}
          tone="indigo"
        />
        <StatTile
          label="Bị đình chỉ"
          value={stats.organizations_suspended}
          icon={FiSlash}
          tone="amber"
        />
        <StatTile
          label="Bị ẩn"
          value={stats.organizations_hidden}
          icon={FiEyeOff}
          tone="violet"
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Tỉ lệ xác minh pháp lý
          </h2>
          <GaugeChart
            value={stats.organizations_verified}
            total={nonDeleted}
            centerLabel="đã xác minh"
            tone="green"
            description="Tỉ lệ tổ chức đã xác minh pháp lý"
            details={[
              {
                key: "verified",
                label: "Đã xác minh",
                value: stats.organizations_verified,
                tone: "green",
              },
              {
                key: "pending",
                label: "Chờ duyệt",
                value: stats.verification_pending,
                tone: "sky",
              },
              {
                key: "unverified",
                label: "Chưa gửi",
                value: unverified,
                tone: "slate",
              },
            ]}
          />
        </div>
        <div
          className={`${panel} flex flex-col justify-between gap-4 p-4 sm:p-6`}
        >
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Phân bổ trạng thái & hiển thị
          </h2>
          <StackedBarChart
            groups={[
              {
                key: "status",
                title: "Trạng thái hoạt động",
                items: [
                  {
                    key: "active",
                    label: "Hoạt động",
                    value: stats.organizations_active,
                    tone: "indigo",
                  },
                  {
                    key: "suspended",
                    label: "Đình chỉ",
                    value: stats.organizations_suspended,
                    tone: "amber",
                  },
                  {
                    key: "deleted",
                    label: "Đã xóa",
                    value: stats.organizations_deleted,
                    tone: "rose",
                  },
                ],
              },
              {
                key: "visibility",
                title: "Hiển thị danh mục",
                items: [
                  {
                    key: "visible",
                    label: "Hiển thị",
                    value: visibleCount,
                    tone: "teal",
                  },
                  {
                    key: "hidden",
                    label: "Bị ẩn",
                    value: stats.organizations_hidden,
                    tone: "violet",
                  },
                ],
              },
            ]}
            description="Phân bổ tổ chức theo trạng thái và hiển thị"
          />
        </div>
      </div>
    </section>
  );
}
