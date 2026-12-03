"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconType } from "react-icons";
import { BsQrCode } from "react-icons/bs";
import { FiCalendar, FiHome, FiMessageSquare, FiUser } from "react-icons/fi";
import {
  DOMAIN_ACTIVE_BOX,
  DOMAIN_TEXT,
  type DomainTone,
} from "@/lib/domainPalette";
import ChatUnreadBadge from "./chat/ChatUnreadBadge";
import { isActivePath } from "./navigation";

type MobileItem = {
  label: string;
  href: string;
  icon: IconType;
  tone: DomainTone;
  // "chat" shows the total unread count, fed by the badge source in the layout.
  badge?: "chat";
};

const mobileItems: MobileItem[] = [
  { label: "Trang chủ", href: "/", icon: FiHome, tone: "teal" },
  { label: "Hoạt động", href: "/activities", icon: FiCalendar, tone: "teal" },
  {
    label: "Tin nhắn",
    href: "/messages",
    icon: FiMessageSquare,
    tone: "sky",
    badge: "chat",
  },
  { label: "Hồ sơ", href: "/account", icon: FiUser, tone: "rose" },
];

function NavTab({ label, href, icon: Icon, tone, badge }: MobileItem) {
  const pathname = usePathname();
  const active = isActivePath(pathname, href);
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      aria-current={active ? "page" : undefined}
      className={`relative flex h-12 min-w-16 flex-col items-center justify-center gap-0.5 rounded-md border px-1 transition-colors ${
        active
          ? `${DOMAIN_ACTIVE_BOX[tone]} ${DOMAIN_TEXT[tone]}`
          : `border-transparent ${DOMAIN_TEXT[tone]}`
      }`}
    >
      <Icon aria-hidden="true" className="text-xl" />
      <span
        aria-hidden="true"
        className={`whitespace-nowrap text-[10px] leading-3 ${
          active
            ? "font-semibold"
            : "font-medium text-slate-500 dark:text-slate-400"
        }`}
      >
        {label}
      </span>
      {badge === "chat" ? <ChatUnreadBadge variant="corner" /> : null}
    </Link>
  );
}

// Four tabs with the check-in button in the center, the one prominent action
// of the bar: a filled teal square leading to /checkin. Scanning itself happens
// in the mobile app or with the phone camera; the web page takes the typed code.
// Each tab carries its word under the icon: a phone shows no title tooltip.
export default function MobileNav() {
  const middle = Math.ceil(mobileItems.length / 2);
  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-10 flex h-14 items-center justify-around border-t border-slate-200 bg-white md:hidden dark:border-slate-800 dark:bg-slate-950 print:hidden"
    >
      {mobileItems.slice(0, middle).map((item) => (
        <NavTab key={item.href} {...item} />
      ))}
      <Link
        href="/checkin"
        aria-label="Điểm danh"
        title="Điểm danh"
        className="flex h-12 min-w-16 flex-col items-center justify-center gap-0.5 rounded-lg border border-teal-700 bg-teal-700 px-1 text-white transition-colors hover:bg-teal-800 dark:border-teal-400 dark:bg-teal-400 dark:text-teal-950 dark:hover:bg-teal-300"
      >
        <BsQrCode aria-hidden="true" className="text-xl" />
        <span
          aria-hidden="true"
          className="whitespace-nowrap text-[10px] font-semibold leading-3"
        >
          Điểm danh
        </span>
      </Link>
      {mobileItems.slice(middle).map((item) => (
        <NavTab key={item.href} {...item} />
      ))}
    </nav>
  );
}
