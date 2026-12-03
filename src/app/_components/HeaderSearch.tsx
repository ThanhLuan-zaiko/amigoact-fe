"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FiSearch } from "react-icons/fi";
import { QUICK_SEARCH_LABEL } from "@/lib/quickSearch";
import QuickSearchBox from "./search/QuickSearchBox";
import { iconButton } from "./ui";

const HOME_PATH = "/";

// On the home page's "Tổ chức" or "Tất cả" activity tab, the box starts with the
// words being searched there, and Enter stays on that tab.
function useSearchScope() {
  const pathname = usePathname();
  const params = useSearchParams();
  const onHome = pathname === HOME_PATH;
  const tab = params.get("tab");
  const organizationsTab = onHome && tab === "orgs";
  // The activity tab reads an old ?city= link as its search, so the box shows it.
  const query =
    params.get("q") || (tab === "activities" ? params.get("city") : "") || "";
  const showsQuery = onHome && (tab === "orgs" || tab === "activities");
  return { organizationsTab, value: showsQuery ? query : "" };
}

// The header search box from md: activities, cities and organizations as the
// viewer types (see QuickSearchBox).
export function HeaderSearchForm() {
  const { organizationsTab, value } = useSearchScope();
  return (
    <div className="hidden max-w-xl flex-1 md:flex">
      <QuickSearchBox
        key={`${organizationsTab}:${value}`}
        mode="bar"
        initialValue={value}
        organizationsTab={organizationsTab}
      />
    </div>
  );
}

// Phones have no room for the box in the header: the magnifier opens the same
// search on a screen of its own, over the page and the bottom bar.
export function HeaderSearchButton() {
  const { organizationsTab, value } = useSearchScope();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // A result opens another page; the screen closes with the move.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on navigation only.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={QUICK_SEARCH_LABEL}
        title={QUICK_SEARCH_LABEL}
        aria-haspopup="dialog"
        className={`${iconButton} md:hidden`}
      >
        <FiSearch aria-hidden="true" />
      </button>
      {open
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={QUICK_SEARCH_LABEL}
              className="fixed inset-0 z-40 flex flex-col bg-white md:hidden dark:bg-slate-950"
            >
              <QuickSearchBox
                mode="sheet"
                initialValue={value}
                organizationsTab={organizationsTab}
                onDone={() => setOpen(false)}
              />
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
