import { FiActivity, FiBriefcase, FiFileText, FiUsers } from "react-icons/fi";
import { mutedText, panel } from "@/app/_components/ui";
import type { PlatformStats } from "@/lib/platformAdmin";
import { formatCount } from "@/lib/platformInsights";

// The size of the platform in four plain numbers. Each has its own unit, so
// they are never drawn on one chart axis.
export default function ScaleStrip({ stats }: { stats: PlatformStats }) {
  const items = [
    { label: "Người dùng", value: stats.users_total, icon: FiUsers },
    {
      label: "Tổ chức",
      value: stats.organizations_total - stats.organizations_deleted,
      icon: FiBriefcase,
    },
    { label: "Hoạt động", value: stats.activities_total, icon: FiActivity },
    { label: "Bài viết", value: stats.posts_total, icon: FiFileText },
  ];
  return (
    <section
      className={`${panel} grid grid-cols-2 gap-4 p-4 sm:grid-cols-4 sm:p-6`}
      aria-label="Quy mô nền tảng"
    >
      {items.map(({ label, value, icon: Icon }) => (
        <div key={label} className="flex flex-col gap-1">
          <span className={`${mutedText} flex items-center gap-1.5`}>
            <Icon aria-hidden="true" /> {label}
          </span>
          <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {formatCount(value)}
          </span>
        </div>
      ))}
    </section>
  );
}
