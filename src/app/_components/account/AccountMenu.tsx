"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FiLogOut, FiShield, FiUser } from "react-icons/fi";
import { DOMAIN_TEXT } from "@/lib/domainPalette";
import { navItems } from "../SideNav";

// The bottom bar cannot hold the whole side navigation, so the destinations
// it misses join this menu on a phone — the same place the mobile app puts
// them (the account menu carries the web SideNav there).
const PHONE_ITEMS = new Set(["/hours", "/certificates", "/organizations"]);

type AccountMenuProps = {
  name: string;
  logoutAction: () => Promise<void>;
  platformAdmin?: boolean;
};

const menuItem =
  "flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-slate-700 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-teal-700 dark:text-slate-300 dark:hover:text-teal-400 dark:focus-visible:outline-teal-400";

export default function AccountMenu({
  name,
  logoutAction,
  platformAdmin = false,
}: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close the menu on a click outside it or on Escape.
  useEffect(() => {
    if (!open) {
      return;
    }
    function onPointerDown(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={`Tài khoản của ${name}`}
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition-colors hover:border-teal-700 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-teal-400 dark:focus-visible:outline-teal-400"
      >
        <FiUser aria-hidden="true" />
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-20 mt-2 flex w-56 flex-col overflow-hidden rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
          <p className="truncate border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-slate-100">
            {name}
          </p>
          <div className="flex flex-col border-b border-slate-200 md:hidden dark:border-slate-800">
            {navItems
              .filter((item) => PHONE_ITEMS.has(item.href))
              .map(({ label, href, icon: Icon, tone }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={menuItem}
                >
                  <Icon aria-hidden="true" className={DOMAIN_TEXT[tone]} />
                  {label}
                </Link>
              ))}
          </div>
          <Link
            href="/account"
            onClick={() => setOpen(false)}
            className={`${menuItem} border-b border-slate-200 dark:border-slate-800`}
          >
            <FiUser aria-hidden="true" />
            Tài khoản
          </Link>
          {platformAdmin ? (
            <Link
              href="/platform"
              onClick={() => setOpen(false)}
              className={`${menuItem} border-b border-slate-200 dark:border-slate-800`}
            >
              <FiShield aria-hidden="true" />
              Quản trị nền tảng
            </Link>
          ) : null}
          <form action={logoutAction}>
            <button type="submit" className={menuItem}>
              <FiLogOut aria-hidden="true" />
              Đăng xuất
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
