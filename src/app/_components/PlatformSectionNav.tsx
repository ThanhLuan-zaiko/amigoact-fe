"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DOMAIN_ACTIVE_BOX, DOMAIN_TEXT } from "@/lib/domainPalette";
import { isActivePlatformPath } from "./navigation";
import { visiblePlatformNavItems } from "./platformNavigation";
import { segmentIdle, segmentItem, segmentList } from "./ui";

const segmentActiveViolet = `${DOMAIN_ACTIVE_BOX.violet} ${DOMAIN_TEXT.violet}`;

type PlatformSectionNavProps = {
  permissions: string[];
};

// Compact platform navigation for screens where the desktop rail is hidden.
export default function PlatformSectionNav({
  permissions,
}: PlatformSectionNavProps) {
  const pathname = usePathname();
  const items = visiblePlatformNavItems(permissions);

  return (
    <nav className={segmentList} aria-label="Quản trị nền tảng">
      {items.map(({ label, href, icon: Icon }) => {
        const active = isActivePlatformPath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`${segmentItem} ${active ? segmentActiveViolet : segmentIdle}`}
          >
            <Icon aria-hidden="true" className={DOMAIN_TEXT.violet} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
