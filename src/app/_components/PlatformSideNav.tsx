"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import { DOMAIN_ACTIVE_BOX, DOMAIN_TEXT } from "@/lib/domainPalette";
import { isActivePlatformPath } from "./navigation";
import { visiblePlatformNavItems } from "./platformNavigation";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 dark:focus-visible:outline-violet-400";

const itemClass = (active: boolean) =>
  `flex items-start gap-3 rounded-md border px-3 py-2.5 transition-colors ${focusRing} ${
    active
      ? `${DOMAIN_ACTIVE_BOX.violet} ${DOMAIN_TEXT.violet}`
      : "border-transparent text-slate-700 hover:border-violet-300 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:border-violet-800 dark:hover:bg-slate-900 dark:hover:text-slate-100"
  }`;

type PlatformSideNavProps = {
  permissions: string[];
};

export default function PlatformSideNav({ permissions }: PlatformSideNavProps) {
  const pathname = usePathname();
  const items = visiblePlatformNavItems(permissions);

  return (
    <nav
      aria-label="Điều hướng quản trị nền tảng"
      className="flex flex-col text-[15px]"
    >
      <div className="flex flex-col gap-1">
        {items.map(({ label, href, icon: Icon, description }) => {
          const active = isActivePlatformPath(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={itemClass(active)}
            >
              <Icon
                aria-hidden="true"
                className={`mt-0.5 shrink-0 ${DOMAIN_TEXT.violet}`}
              />
              <span className="min-w-0">
                <span className="block font-semibold">{label}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  {description}
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-5 border-t border-slate-200 pt-3 dark:border-slate-800">
        <Link href="/" className={itemClass(false)}>
          <FiArrowLeft
            aria-hidden="true"
            className={`mt-0.5 shrink-0 ${DOMAIN_TEXT.teal}`}
          />
          <span className="min-w-0">
            <span className="block font-semibold">Về trang người dùng</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              Hoạt động, cộng đồng
            </span>
          </span>
        </Link>
      </div>
    </nav>
  );
}
