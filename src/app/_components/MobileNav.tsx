"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconType } from "react-icons";
import { FiCalendar, FiHome, FiMessageSquare, FiUser } from "react-icons/fi";
import {
  DOMAIN_ACTIVE_BOX,
  DOMAIN_TEXT,
  type DomainTone,
} from "@/lib/domainPalette";
import { isActivePath } from "./navigation";

type MobileItem = {
  label: string;
  href: string;
  icon: IconType;
  tone: DomainTone;
};

const mobileItems: MobileItem[] = [
  { label: "Trang chủ", href: "/", icon: FiHome, tone: "teal" },
  { label: "Hoạt động", href: "/activities", icon: FiCalendar, tone: "teal" },
  { label: "Tin nhắn", href: "/messages", icon: FiMessageSquare, tone: "sky" },
  { label: "Hồ sơ", href: "/account", icon: FiUser, tone: "rose" },
];

export default function MobileNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-10 flex h-14 items-center justify-around border-t border-slate-200 bg-white md:hidden dark:border-slate-800 dark:bg-slate-950 print:hidden"
    >
      {mobileItems.map(({ label, href, icon: Icon, tone }) => {
        const active = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-label={label}
            title={label}
            aria-current={active ? "page" : undefined}
            className={`flex h-10 w-12 items-center justify-center rounded-md border transition-colors ${
              active
                ? `${DOMAIN_ACTIVE_BOX[tone]} ${DOMAIN_TEXT[tone]}`
                : `border-transparent ${DOMAIN_TEXT[tone]}`
            }`}
          >
            <Icon aria-hidden="true" className="text-xl" />
          </Link>
        );
      })}
    </nav>
  );
}
