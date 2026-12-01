"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { FiCalendar, FiMessageCircle } from "react-icons/fi";
import { loadOrgMembers } from "@/app/_actions/orgMembers";
import { attempt, type ChatResult, type ChatRoom } from "@/lib/chat";
import { formatDate, initials, type MemberInfo } from "@/lib/organizations";
import { orgBase } from "@/lib/orgRoutes";
import { PAGE_SIZE } from "@/lib/pagination";
import type { RoleList } from "@/lib/roles";
import IconStat from "../IconStat";
import MemberActions from "../organizations/MemberActions";
import MemberRoles from "../organizations/MemberRoles";
import { useTimeZone } from "../TimeZoneContext";
import { iconButton, mutedText, secondaryButton } from "../ui";

type Loaded = {
  items: MemberInfo[];
  total: number;
  nextOffset: number | null;
  viewer: Parameters<typeof MemberActions>[0]["viewer"];
  roles: RoleList | null;
  currentUserId: string;
};

type State =
  | { status: "loading" }
  | { status: "ready"; data: Loaded }
  | { status: "failed"; error: string };

function merge(result: Loaded, page: Loaded, append: boolean): Loaded {
  return {
    ...page,
    items: append ? [...result.items, ...page.items] : page.items,
  };
}

// The organization members of the room, the same rows and actions as the members
// page, plus a direct-message button. "Tải thêm" appends the next page.
export default function OrgMembersTab({
  room,
  viewerIsOwner,
  syncSignal,
  onOpenDm,
}: {
  room: ChatRoom;
  viewerIsOwner: boolean;
  // Increments when members or roles change anywhere; the loaded pages reload.
  syncSignal: number;
  onOpenDm: (slug: string, userId: string) => Promise<ChatResult>;
}) {
  const timeZone = useTimeZone();
  const slug = room.org.slug;
  const [state, setState] = useState<State>({ status: "loading" });
  const [dmError, setDmError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const readyRef = useRef<Loaded | null>(null);
  readyRef.current = state.status === "ready" ? state.data : null;

  const loadPage = useCallback(
    (offset: number, append: boolean) =>
      startTransition(async () => {
        const result = await attempt(() => loadOrgMembers(slug, offset));
        if (!result.ok) {
          setState((previous) =>
            append && previous.status === "ready"
              ? previous
              : { status: "failed", error: result.error },
          );
          return;
        }
        const { page, organization, roles, currentUserId } = result.data;
        const loaded: Loaded = {
          items: page.items,
          total: page.total,
          nextOffset: page.next_offset,
          viewer: organization.viewer,
          roles,
          currentUserId,
        };
        setState((previous) => ({
          status: "ready",
          data:
            append && previous.status === "ready"
              ? merge(previous.data, loaded, true)
              : loaded,
        }));
      }),
    [slug],
  );

  // Every loaded page is refetched, so rows edited anywhere update in place.
  const reloadAll = useCallback(
    () =>
      startTransition(async () => {
        const current = readyRef.current;
        if (!current) {
          return;
        }
        const pages = Math.max(1, Math.ceil(current.items.length / PAGE_SIZE));
        const results = await Promise.all(
          Array.from({ length: pages }, (_, index) =>
            attempt(() => loadOrgMembers(slug, index * PAGE_SIZE)),
          ),
        );
        if (!results[0]?.ok) {
          setState({
            status: "failed",
            error:
              results[0] && !results[0].ok
                ? results[0].error
                : "Không tải được danh sách.",
          });
          return;
        }
        const items: MemberInfo[] = [];
        let last = results[0];
        for (const result of results) {
          if (result.ok) {
            items.push(...result.data.page.items);
            last = result;
          }
        }
        if (last.ok) {
          setState({
            status: "ready",
            data: {
              items,
              total: last.data.page.total,
              nextOffset: last.data.page.next_offset,
              viewer: last.data.organization.viewer,
              roles: last.data.roles,
              currentUserId: last.data.currentUserId,
            },
          });
        }
      }),
    [slug],
  );

  const firstSync = useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: syncSignal is the trigger, not an input.
  useEffect(() => {
    if (firstSync.current) {
      firstSync.current = false;
      loadPage(0, false);
      return;
    }
    reloadAll();
    // loadPage and reloadAll are stable per slug, which identifies the tab content.
  }, [syncSignal, loadPage, reloadAll]);

  function openDm(userId: string) {
    startTransition(async () => {
      const result = await onOpenDm(slug, userId);
      setDmError(result.ok ? null : result.error);
    });
  }

  if (state.status === "loading") {
    return <p className={mutedText}>Đang tải…</p>;
  }
  if (state.status === "failed") {
    return (
      <p className="text-sm text-red-700 dark:text-red-400">{state.error}</p>
    );
  }
  const { data } = state;
  return (
    <section className="flex min-h-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="flex-1 text-sm font-semibold">
          {data.total} thành viên
        </h3>
        <Link
          href={`${orgBase(slug, viewerIsOwner)}/members`}
          className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
        >
          Mở trang Thành viên
        </Link>
      </div>
      {dmError ? (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {dmError}
        </p>
      ) : null}
      <ul className="flex flex-col divide-y divide-slate-200 dark:divide-slate-800">
        {data.items.map((member) => (
          <li
            key={member.user_id}
            className="flex flex-wrap items-center gap-3 py-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-sm font-bold text-slate-700 dark:border-slate-800 dark:text-slate-300">
              {initials(member.full_name)}
            </div>
            <div className="min-w-0 flex-1 basis-32">
              <p className="truncate text-sm font-semibold">
                {member.full_name}
              </p>
              <IconStat icon={FiCalendar} label="Ngày tham gia">
                {formatDate(member.joined_at, timeZone)}
              </IconStat>
            </div>
            <MemberRoles member={member} />
            {member.user_id !== data.currentUserId ? (
              <button
                type="button"
                onClick={() => openDm(member.user_id)}
                aria-label={`Nhắn riêng với ${member.full_name}`}
                title={`Nhắn riêng với ${member.full_name}`}
                className={`${iconButton} border-transparent`}
              >
                <FiMessageCircle aria-hidden="true" />
              </button>
            ) : null}
            <MemberActions
              slug={slug}
              viewer={data.viewer}
              member={member}
              currentUserId={data.currentUserId}
              roles={data.roles}
            />
          </li>
        ))}
      </ul>
      {data.nextOffset !== null ? (
        <button
          type="button"
          onClick={() => loadPage(data.nextOffset ?? 0, true)}
          className={secondaryButton}
        >
          Tải thêm
        </button>
      ) : null}
    </section>
  );
}
