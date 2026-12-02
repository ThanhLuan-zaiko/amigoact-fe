import { FiArrowDownRight, FiArrowUpRight, FiMinus } from "react-icons/fi";
import IconTile from "@/app/_components/IconTile";
import { panel } from "@/app/_components/ui";
import type { DomainTone } from "@/lib/domainPalette";
import {
  formatCount,
  type Trend,
  trendChange,
  trendText,
} from "@/lib/platformInsights";

const DIRECTION = {
  up: {
    icon: FiArrowUpRight,
    className: "text-green-700 dark:text-green-400",
  },
  down: {
    icon: FiArrowDownRight,
    className: "text-red-700 dark:text-red-400",
  },
  flat: { icon: FiMinus, className: "text-slate-500 dark:text-slate-400" },
} as const;

// A number for the chosen window and how it moved against the window before.
export default function TrendTile({
  label,
  trend,
  days,
  icon,
  tone,
}: {
  label: string;
  trend: Trend;
  days: number;
  icon: Parameters<typeof IconTile>[0]["icon"];
  tone: DomainTone;
}) {
  const change = trendChange(trend);
  const { icon: Arrow, className } = DIRECTION[change.direction];
  return (
    <div className={`${panel} flex items-center gap-3 p-4`}>
      <IconTile icon={icon} tone={tone} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm text-slate-500 dark:text-slate-400">
          {label}
        </div>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {formatCount(trend.current)}
          </span>
          <span
            className={`inline-flex items-center gap-0.5 text-sm font-semibold ${className}`}
            title={`${days} ngày trước đó: ${formatCount(trend.previous)}`}
          >
            <Arrow aria-hidden="true" />
            {trendText(change)}
          </span>
        </div>
      </div>
    </div>
  );
}
