import IconTile from "@/app/_components/IconTile";
import { panel } from "@/app/_components/ui";
import type { DomainTone } from "@/lib/domainPalette";

// One headline number of a platform page: an icon tile, a label, the value.
export default function StatTile({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: Parameters<typeof IconTile>[0]["icon"];
  tone: DomainTone;
}) {
  return (
    <div className={`${panel} flex items-center gap-3 p-4`}>
      <IconTile icon={icon} tone={tone} size="sm" />
      <div className="min-w-0">
        <div className="truncate text-sm text-slate-500 dark:text-slate-400">
          {label}
        </div>
        <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {value}
        </div>
      </div>
    </div>
  );
}
