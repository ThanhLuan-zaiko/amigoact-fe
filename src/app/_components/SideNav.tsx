"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  FiAward,
  FiCalendar,
  FiClock,
  FiHome,
  FiMessageSquare,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import {
  DOMAIN_ACTIVE_BOX,
  DOMAIN_TEXT,
  type DomainTone,
} from "@/lib/domainPalette";
import { isActivePath } from "./navigation";
import PlatformSideNav from "./PlatformSideNav";

type NavItem = {
  label: string;
  href: string;
  icon: IconType;
  tone: DomainTone;
};

const navItems: NavItem[] = [
  { label: "Trang chủ", href: "/", icon: FiHome, tone: "teal" },
  { label: "Hoạt động", href: "/activities", icon: FiCalendar, tone: "teal" },
  { label: "Giờ tình nguyện", href: "/hours", icon: FiClock, tone: "green" },
  { label: "Chứng nhận", href: "/certificates", icon: FiAward, tone: "amber" },
  {
    label: "Tổ chức của tôi",
    href: "/organizations",
    icon: FiUsers,
    tone: "indigo",
  },
  { label: "Tin nhắn", href: "/messages", icon: FiMessageSquare, tone: "sky" },
  { label: "Hồ sơ", href: "/account", icon: FiUser, tone: "rose" },
];

type SideNavProps = {
  // The joined organizations, rendered on the server.
  children: ReactNode;
  platformPermissions?: string[];
};

export default function SideNav({
  children,
  platformPermissions = [],
}: SideNavProps) {
  const pathname = usePathname();
  if (
    platformPermissions.length > 0 &&
    (pathname === "/platform" || pathname.startsWith("/platform/"))
  ) {
    return <PlatformSideNav permissions={platformPermissions} />;
  }
  return (
    <nav
      aria-label="Điều hướng chính"
      className="flex flex-col gap-1 text-[15px]"
    >
      {navItems.map(({ label, href, icon: Icon, tone }) => {
        const active = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-md border px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400 ${
              active
                ? `${DOMAIN_ACTIVE_BOX[tone]} font-bold ${DOMAIN_TEXT[tone]}`
                : "border-transparent text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-900 dark:hover:text-slate-100"
            }`}
          >
            <Icon
              aria-hidden="true"
              className={`shrink-0 ${DOMAIN_TEXT[tone]}`}
            />
            {label}
          </Link>
        );
      })}

      <h2 className="mt-6 px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Tổ chức đã tham gia
      </h2>
      {children}
    </nav>
  );
}
