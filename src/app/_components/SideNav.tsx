"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
import ChatUnreadBadge from "./chat/ChatUnreadBadge";
import { isActivePath } from "./navigation";
import PlatformSideNav from "./PlatformSideNav";
import type { PlatformCounts } from "./platformNavigation";

type NavItem = {
  label: string;
  href: string;
  icon: IconType;
  tone: DomainTone;
  // "chat" shows the total unread count, fed by the badge source in the layout.
  badge?: "chat";
};

export const navItems: NavItem[] = [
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
  {
    label: "Tin nhắn",
    href: "/messages",
    icon: FiMessageSquare,
    tone: "sky",
    badge: "chat",
  },
  { label: "Hồ sơ", href: "/account", icon: FiUser, tone: "rose" },
];

type SideNavProps = {
  platformPermissions?: string[];
  platformRoles?: string[];
  platformCounts?: PlatformCounts;
};

export default function SideNav({
  platformPermissions = [],
  platformRoles = [],
  platformCounts,
}: SideNavProps) {
  const pathname = usePathname();
  if (
    platformPermissions.length > 0 &&
    (pathname === "/platform" || pathname.startsWith("/platform/"))
  ) {
    return (
      <PlatformSideNav
        permissions={platformPermissions}
        roles={platformRoles}
        counts={platformCounts}
      />
    );
  }
  return (
    <nav
      aria-label="Điều hướng chính"
      className="flex flex-col gap-1 text-[15px]"
    >
      {navItems.map(({ label, href, icon: Icon, tone, badge }) => {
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
            {badge === "chat" ? <ChatUnreadBadge variant="pill" /> : null}
          </Link>
        );
      })}
    </nav>
  );
}
