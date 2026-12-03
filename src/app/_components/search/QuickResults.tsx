"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  FiArrowRight,
  FiAward,
  FiCalendar,
  FiClock,
  FiLoader,
  FiMapPin,
  FiMessageSquare,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import type { DomainTone } from "@/lib/domainPalette";
import { avatarSurface } from "@/lib/domainPalette";
import { focusClass } from "@/lib/focus";
import { initials } from "@/lib/organizations";
import type { PageHitIcon } from "@/lib/pageSearch";
import { sizedSrc } from "@/lib/pictureSizes";
import type { QuickItem } from "@/lib/quickSearch";
import IconTile from "../IconTile";
import type { QuickSearchState } from "./useQuickSearch";

const HEADINGS: Partial<Record<QuickItem["kind"], string>> = {
  page: "Trên trang này",
  city: "Thành phố",
  activity: "Hoạt động",
  organization: "Tổ chức",
};

const notice =
  "px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400";

function OrgMark({
  item,
}: {
  item: Extract<QuickItem, { kind: "organization" }>;
}) {
  const { organization } = item;
  if (organization.logo_url) {
    return (
      // biome-ignore lint/performance/noImgElement: the picture is a same-origin proxy path.
      <img
        src={sizedSrc(organization.logo_url, 320)}
        alt=""
        className={`h-8 w-8 shrink-0 rounded-md border border-slate-300 object-cover dark:border-slate-700 ${focusClass(organization.logo_focus)}`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${avatarSurface(organization.name)}`}
    >
      {initials(organization.name)}
    </span>
  );
}

// Each page's own items keep the icon and color of that page in the side
// navigation.
const PAGE_ICONS: Record<PageHitIcon, { icon: IconType; tone: DomainTone }> = {
  calendar: { icon: FiCalendar, tone: "teal" },
  clock: { icon: FiClock, tone: "green" },
  award: { icon: FiAward, tone: "amber" },
  users: { icon: FiUsers, tone: "indigo" },
  message: { icon: FiMessageSquare, tone: "sky" },
  user: { icon: FiUser, tone: "rose" },
};

function rowContent(item: QuickItem, words: string): ReactNode {
  switch (item.kind) {
    case "page": {
      const { icon, tone } = PAGE_ICONS[item.hit.icon];
      return (
        <>
          <IconTile icon={icon} tone={tone} size="sm" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-semibold">{item.hit.title}</span>
            {item.hit.detail ? (
              <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                {item.hit.detail}
              </span>
            ) : null}
          </span>
        </>
      );
    }
    case "city":
      return (
        <>
          <IconTile icon={FiMapPin} size="sm" />
          <span className="min-w-0 truncate">
            Hoạt động ở <span className="font-semibold">{item.city}</span>
          </span>
        </>
      );
    case "activity": {
      const { activity } = item;
      const place = activity.is_remote ? "Trực tuyến" : activity.city;
      return (
        <>
          <IconTile icon={FiCalendar} size="sm" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-semibold">{activity.title}</span>
            <span className="truncate text-xs text-slate-500 dark:text-slate-400">
              {[activity.organization_name, place].filter(Boolean).join(" · ")}
            </span>
          </span>
        </>
      );
    }
    case "organization":
      return (
        <>
          <OrgMark item={item} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-semibold">
              {item.organization.name}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <FiUsers aria-hidden="true" />
              {item.organization.member_count}
            </span>
          </span>
        </>
      );
    default:
      return (
        <>
          <FiArrowRight aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 truncate font-semibold">
            {item.kind === "all-activities"
              ? `Xem tất cả hoạt động cho “${words}”`
              : `Xem tất cả tổ chức cho “${words}”`}
          </span>
        </>
      );
  }
}

// The list under the header search box: cities, activities and organizations,
// then the links to the full lists. Rows are options of the box's listbox, so
// arrow keys move the highlight and Enter opens it.
export default function QuickResults({
  listId,
  state,
  items,
  highlight,
  onHighlight,
  onPick,
}: {
  listId: string;
  state: QuickSearchState;
  items: QuickItem[];
  highlight: number;
  onHighlight: (index: number) => void;
  onPick: () => void;
}) {
  if (state.offline) {
    return <p className={notice}>Mất kết nối. Vui lòng thử lại.</p>;
  }
  if (!state.result) {
    return (
      <p className={`${notice} flex items-center justify-center gap-2`}>
        <FiLoader aria-hidden="true" className="animate-spin" />
        Đang tìm…
      </p>
    );
  }
  if (items.length === 0) {
    return (
      <p className={notice}>
        {state.result.failed
          ? "Không tải được kết quả. Vui lòng thử lại."
          : `Không tìm thấy hoạt động, thành phố hay tổ chức nào khớp “${state.words}”.`}
      </p>
    );
  }
  const words = state.words ?? "";
  return (
    <div
      id={listId}
      role="listbox"
      aria-label="Kết quả tìm kiếm"
      aria-busy={state.loading}
      className="flex flex-col py-1"
    >
      {items.map((item, index) => {
        const heading =
          HEADINGS[item.kind] && items[index - 1]?.kind !== item.kind
            ? HEADINGS[item.kind]
            : null;
        const previous = items[index - 1]?.kind;
        const footerStart =
          !HEADINGS[item.kind] &&
          previous !== undefined &&
          !!HEADINGS[previous];
        const active = index === highlight;
        const tone = active
          ? "bg-teal-50 text-teal-800 dark:bg-teal-950/40 dark:text-teal-300"
          : item.kind.startsWith("all-")
            ? "text-teal-700 dark:text-teal-400"
            : "text-slate-900 dark:text-slate-100";
        return (
          <div
            key={item.key}
            className={
              footerStart
                ? "mt-1 border-t border-slate-200 pt-1 dark:border-slate-800"
                : ""
            }
          >
            {heading ? (
              <p className="px-4 pt-2 pb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {heading}
                {item.kind === "page" && state.result?.page
                  ? ` · ${state.result.page.label}`
                  : ""}
              </p>
            ) : null}
            <Link
              id={`${listId}-${index}`}
              href={item.href}
              role="option"
              aria-selected={active}
              tabIndex={-1}
              onMouseEnter={() => onHighlight(index)}
              onClick={onPick}
              className={`flex min-h-11 items-center gap-3 px-4 py-2 text-sm transition-colors ${tone}`}
            >
              {rowContent(item, words)}
            </Link>
          </div>
        );
      })}
    </div>
  );
}
