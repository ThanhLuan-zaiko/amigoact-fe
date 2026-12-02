import Link from "next/link";
import IconTile from "@/app/_components/IconTile";
import { panel } from "@/app/_components/ui";
import type { DomainTone } from "@/lib/domainPalette";

// One headline number of a platform page: an icon tile, a label, the value.
// With href it leads to the list behind the number.
export default function StatTile({
  label,
  value,
  icon,
  tone,
  href,
  hint,
}: {
  label: string;
  value: number;
  icon: Parameters<typeof IconTile>[0]["icon"];
  tone: DomainTone;
  href?: string;
  // A second line under the number, such as how long the oldest item waited.
  hint?: string;
}) {
  const body = (
    <>
      <IconTile icon={icon} tone={tone} size="sm" />
      <div className="min-w-0">
        <div className="truncate text-sm text-slate-500 dark:text-slate-400">
          {label}
        </div>
        <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {value.toLocaleString("vi-VN")}
        </div>
        {hint ? (
          <div className="truncate text-xs text-slate-500 dark:text-slate-400">
            {hint}
          </div>
        ) : null}
      </div>
    </>
  );
  if (!href) {
    return <div className={`${panel} flex items-center gap-3 p-4`}>{body}</div>;
  }
  return (
    <Link
      href={href}
      className={`${panel} flex items-center gap-3 p-4 transition-colors hover:border-violet-300 hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 dark:hover:border-violet-800 dark:hover:bg-violet-950/40 dark:focus-visible:outline-violet-400`}
    >
      {body}
    </Link>
  );
}
