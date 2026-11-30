import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import type { DomainTone } from "@/lib/domainPalette";
import BackLink from "./BackLink";
import IconTile from "./IconTile";
import { mutedText, panel } from "./ui";

type PageHeaderProps = {
  title: string;
  description?: string;
  icon: IconType;
  tone: DomainTone;
  actions?: ReactNode;
  // The fallback address of the back arrow, for screens inside a section.
  backHref?: string;
};

// Structured domain-colored header that anchors top-level screens.
export default function PageHeader({
  title,
  description,
  icon,
  tone,
  actions,
  backHref,
}: PageHeaderProps) {
  return (
    <header
      className={`${panel} flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5`}
    >
      <div className="flex min-w-0 items-center gap-3">
        {backHref ? <BackLink href={backHref} /> : null}
        <IconTile icon={icon} tone={tone} size="md" />
        <div className="min-w-0">
          <h1 className="truncate text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
            {title}
          </h1>
          {description ? (
            <p className={`${mutedText} mt-0.5`}>{description}</p>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}
