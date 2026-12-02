"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { FiBriefcase, FiCompass, FiSearch, FiUser } from "react-icons/fi";
import { searchPlatform } from "@/app/_actions/platformExtra";
import DialogCloseButton from "@/app/_components/DialogCloseButton";
import { visiblePlatformNavItems } from "@/app/_components/platformNavigation";
import { inputField, mutedText, neutralButton } from "@/app/_components/ui";
import type { SearchResult } from "@/lib/platformData";
import { USER_STATUS_LABELS } from "@/lib/platformInsights";
import { ORG_STATE_LABELS, type OrgState } from "@/lib/platformView";

type Hit = {
  key: string;
  href: string;
  label: string;
  hint: string;
  kind: string;
};

const EMPTY: SearchResult = { organizations: [], users: [] };

function hits(
  query: string,
  result: SearchResult,
  permissions: string[],
): Hit[] {
  const text = query.trim().toLowerCase();
  const pages = visiblePlatformNavItems(permissions)
    .filter((item) => !text || item.label.toLowerCase().includes(text))
    .map((item) => ({
      key: item.href,
      href: item.href,
      label: item.label,
      hint: item.description,
      kind: "page",
    }));
  const orgs = result.organizations.map((org) => ({
    key: `org-${org.id}`,
    href: `/platform/organizations/${org.id}`,
    label: org.name,
    hint: `/${org.slug} · ${ORG_STATE_LABELS[org.state as OrgState] ?? org.state}`,
    kind: "org",
  }));
  const users = result.users.map((user) => ({
    key: `user-${user.id}`,
    href: `/platform/users/${user.id}`,
    label: user.full_name,
    hint: `${user.email} · ${USER_STATUS_LABELS[user.status] ?? user.status}`,
    kind: "user",
  }));
  return [...pages, ...orgs, ...users];
}

const ICONS = { page: FiCompass, org: FiBriefcase, user: FiUser } as const;

// Ctrl+K (or Cmd+K) anywhere in /platform: jump to a section, an organization, or an account.
export default function PlatformSearch({
  permissions,
}: {
  permissions: string[];
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult>(EMPTY);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);

  function open() {
    dialogRef.current?.showModal();
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        dialogRef.current?.showModal();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (query.trim().length < 1) {
      setResult(EMPTY);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(() => {
      searchPlatform(query)
        .catch(() => EMPTY)
        .then((next) => {
          if (!cancelled) {
            setResult(next);
            setActive(0);
            setLoading(false);
          }
        });
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const list = hits(query, result, permissions);

  function go(hit: Hit | undefined) {
    if (!hit) return;
    dialogRef.current?.close();
    setQuery("");
    router.push(hit.href);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, list.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(list[active]);
    }
  }

  return (
    <>
      <button type="button" onClick={open} className={neutralButton}>
        <FiSearch aria-hidden="true" />
        <span>Tìm nhanh</span>
        <kbd className="hidden rounded-sm border border-slate-300 px-1.5 text-xs text-slate-500 sm:inline dark:border-slate-700 dark:text-slate-400">
          Ctrl K
        </kbd>
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl rounded-lg border border-slate-200 bg-white p-0 text-slate-900 shadow-sm backdrop:bg-slate-900/50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
      >
        <div className="flex flex-col gap-3 p-4">
          <h2 id={titleId} className="sr-only">
            Tìm nhanh trong khu quản trị
          </h2>
          <div className="flex items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              onKeyDown={onKeyDown}
              placeholder="Tên tổ chức, email, hoặc tên trang"
              aria-label="Tìm nhanh"
              aria-controls={`${titleId}-list`}
              className={`${inputField} min-w-0 flex-1`}
            />
            <DialogCloseButton onClick={() => dialogRef.current?.close()} />
          </div>
          <ul
            id={`${titleId}-list`}
            className="flex max-h-[50vh] flex-col overflow-y-auto"
          >
            {list.map((hit, index) => {
              const Icon = ICONS[hit.kind as keyof typeof ICONS];
              return (
                <li key={hit.key}>
                  <button
                    type="button"
                    onClick={() => go(hit)}
                    onMouseEnter={() => setActive(index)}
                    aria-current={index === active ? "true" : undefined}
                    className={`flex w-full items-start gap-3 rounded-md border px-3 py-2 text-left transition-colors ${
                      index === active
                        ? "border-violet-300 bg-violet-50 dark:border-violet-800 dark:bg-violet-950/40"
                        : "border-transparent"
                    }`}
                  >
                    <Icon
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-violet-700 dark:text-violet-400"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">
                        {hit.label}
                      </span>
                      <span className={`${mutedText} block truncate`}>
                        {hit.hint}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {query.trim().length >= 1 && !loading && list.length === 0 ? (
            <p className={mutedText}>Không tìm thấy kết quả phù hợp.</p>
          ) : null}
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ↑ ↓ để chọn · Enter để mở · Esc để đóng
          </p>
        </div>
      </dialog>
    </>
  );
}
