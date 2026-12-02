"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import { DOMAIN_ACTIVE_BOX, DOMAIN_TEXT } from "@/lib/domainPalette";
import {
  CHIP_TONES,
  PLATFORM_ROLE_LABELS,
  PLATFORM_ROLE_TONES,
} from "@/lib/platformView";
import { isActivePlatformPath } from "./navigation";
import {
  type PlatformCounts,
  visiblePlatformNavItems,
} from "./platformNavigation";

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
  roles?: string[];
  counts?: PlatformCounts;
};

export default function PlatformSideNav({
  permissions,
  roles = [],
  counts,
}: PlatformSideNavProps) {
  const pathname = usePathname();
  const items = visiblePlatformNavItems(permissions);

  return (
    <nav
      aria-label="Điều hướng quản trị nền tảng"
      className="flex flex-col text-[15px]"
    >
      <div className="flex flex-col gap-1">
        <p className="mb-2 flex flex-wrap items-center gap-1 px-3 text-xs text-slate-500 dark:text-slate-400">
          Vai trò:
          {roles.map((role) => (
            <span
              key={role}
              className={CHIP_TONES[PLATFORM_ROLE_TONES[role] ?? "slate"]}
            >
              {PLATFORM_ROLE_LABELS[role] ?? role}
            </span>
          ))}
        </p>
        {items.map(({ label, href, icon: Icon, description, count }) => {
          const waiting = count && counts ? counts[count] : 0;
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
                <span className="flex items-center gap-2 font-semibold">
                  {label}
                  {waiting > 0 ? (
                    <span className="rounded-full bg-violet-700 px-1.5 text-xs font-semibold text-white dark:bg-violet-400 dark:text-violet-950">
                      {waiting > 99 ? "99+" : waiting}
                      <span className="sr-only"> việc đang chờ</span>
                    </span>
                  ) : null}
                </span>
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
