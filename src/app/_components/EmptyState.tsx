import type { IconType } from "react-icons";
import { FiInbox } from "react-icons/fi";
import type { DomainTone } from "@/lib/domainPalette";
import IconTile from "./IconTile";

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: IconType;
  tone?: DomainTone;
};

export default function EmptyState({
  title,
  description,
  icon = FiInbox,
  tone = "teal",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-white px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-900/50">
      <IconTile icon={icon} tone={tone} size="lg" />
      <p className="font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </p>
      <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}
