"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { FiLoader, FiSearch } from "react-icons/fi";
import {
  moveHighlight,
  QUICK_SEARCH_LABEL,
  QUICK_SEARCH_MAX,
  quickItems,
  searchWords,
  submitHref,
} from "@/lib/quickSearch";
import DialogCloseButton from "../DialogCloseButton";
import QuickResults from "./QuickResults";
import { useQuickSearch } from "./useQuickSearch";

type QuickSearchBoxProps = {
  // "bar" sits in the header with the list floating under it; "sheet" fills
  // the phone search screen with the list below the box.
  mode: "bar" | "sheet";
  initialValue: string;
  // On the home page's organization tab, Enter opens the organization list.
  organizationsTab: boolean;
  // Called after a result opens, and by the sheet's close button.
  onDone?: () => void;
};

// One search box for activities, cities and organizations. It searches as the
// viewer types; arrow keys walk the results and Enter opens the highlighted
// one, or the full list when none is highlighted.
export default function QuickSearchBox({
  mode,
  initialValue,
  organizationsTab,
  onDone,
}: QuickSearchBoxProps) {
  const router = useRouter();
  const pathname = usePathname();
  const listId = useId();
  const box = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(initialValue);
  const [open, setOpen] = useState(mode === "sheet");
  const [highlight, setHighlight] = useState(-1);
  const state = useQuickSearch(value, pathname);
  const words = searchWords(value);
  const items =
    state.result && state.words ? quickItems(state.words, state.result) : [];
  const picked = items[highlight];
  const showList = open && words !== null;

  // A click outside the bar closes its list.
  useEffect(() => {
    if (mode !== "bar" || !open) {
      return;
    }
    function onPointer(event: PointerEvent) {
      if (!box.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [mode, open]);

  function finish() {
    setOpen(mode === "sheet");
    setHighlight(-1);
    onDone?.();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setHighlight((current) =>
        moveHighlight(
          current,
          items.length,
          event.key === "ArrowDown" ? 1 : -1,
        ),
      );
    } else if (event.key === "Escape") {
      if (mode === "sheet") {
        onDone?.();
      } else {
        setOpen(false);
        setHighlight(-1);
      }
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const href = picked
      ? picked.href
      : words
        ? submitHref(words, organizationsTab)
        : null;
    if (href) {
      router.push(href);
      finish();
    }
  }

  const form = (
    <form
      onSubmit={onSubmit}
      className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm text-slate-500 transition-colors focus-within:border-teal-700 dark:border-slate-800 dark:focus-within:border-teal-400"
    >
      <FiSearch aria-hidden="true" className="shrink-0" />
      <input
        type="search"
        role="combobox"
        aria-label={QUICK_SEARCH_LABEL}
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={picked ? `${listId}-${highlight}` : undefined}
        autoComplete="off"
        value={value}
        maxLength={QUICK_SEARCH_MAX}
        placeholder={QUICK_SEARCH_LABEL}
        onChange={(event) => {
          setValue(event.target.value);
          setHighlight(-1);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className="w-full min-w-0 bg-transparent text-slate-900 outline-none placeholder:text-slate-500 dark:text-slate-100"
      />
      {state.loading ? (
        <FiLoader aria-hidden="true" className="shrink-0 animate-spin" />
      ) : null}
    </form>
  );

  const results = showList ? (
    <QuickResults
      listId={listId}
      state={state}
      items={items}
      highlight={highlight}
      onHighlight={setHighlight}
      onPick={finish}
    />
  ) : null;

  if (mode === "sheet") {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          {form}
          <DialogCloseButton onClick={() => onDone?.()} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {results ?? (
            <p className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Gõ tên hoạt động, thành phố hoặc tổ chức.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={box} className="relative flex min-w-0 flex-1">
      {form}
      {results ? (
        <div className="absolute inset-x-0 top-full z-20 mt-2 max-h-[70vh] overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          {results}
        </div>
      ) : null}
    </div>
  );
}
