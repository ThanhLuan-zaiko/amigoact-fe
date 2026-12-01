"use client";

import { useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import type { ChatResult, ChatRoom } from "@/lib/chat";
import { orgTopic } from "@/lib/realtime";
import { useTopics } from "../realtime/hooks";
import { iconButton, sectionTitle } from "../ui";
import ChannelMembersTab from "./ChannelMembersTab";
import OrgMembersTab from "./OrgMembersTab";

// Someone joined, left, was removed, or changed role: the same events the
// members page follows with LiveRefresh, so the two views stay in sync.
const MEMBER_EVENTS = new Set(["members.changed", "roles.changed"]);

// The members of the room's organization in a dialog: the same rows, actions and
// permission rules as the members page. A restricted channel adds a "Kênh" tab
// for its managers with the channel member list.
export default function ChatMembersDialog({
  room,
  viewerIsOwner,
  onClose,
  onOpenDm,
}: {
  room: ChatRoom;
  viewerIsOwner: boolean;
  onClose: () => void;
  onOpenDm: (slug: string, userId: string) => Promise<ChatResult>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const channelTab =
    room.kind === "channel" && room.restricted && room.can_manage;
  const [tab, setTab] = useState<"channel" | "org">(
    channelTab ? "channel" : "org",
  );
  const [syncSignal, setSyncSignal] = useState(0);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  useTopics([orgTopic(room.org.id)], ({ kind }) => {
    if (MEMBER_EVENTS.has(kind)) {
      setSyncSignal((value) => value + 1);
    }
  });

  async function openDmAndClose(slug: string, userId: string) {
    const result = await onOpenDm(slug, userId);
    if (result.ok) {
      onClose();
    }
    return result;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={`Thành viên của ${room.org.name}`}
      onClose={onClose}
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg flex-col rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-sm backdrop:bg-slate-900/50 open:flex dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="flex items-center gap-2 border-b border-slate-200 p-4 dark:border-slate-800">
        <h2 className={`${sectionTitle} flex-1`}>Thành viên</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          title="Đóng"
          className={iconButton}
        >
          <FiX aria-hidden="true" />
        </button>
      </div>
      {channelTab ? (
        <div
          role="tablist"
          aria-label="Danh sách thành viên"
          className="flex gap-1 border-b border-slate-200 px-4 pt-2 dark:border-slate-800"
        >
          {(
            [
              { value: "channel", label: "Kênh" },
              { value: "org", label: "Tổ chức" },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={tab === item.value}
              onClick={() => setTab(item.value)}
              className={`rounded-t-md border-b-2 px-3 py-1.5 text-sm font-semibold ${
                tab === item.value
                  ? "border-teal-700 text-teal-700 dark:border-teal-400 dark:text-teal-400"
                  : "border-transparent text-slate-500 dark:text-slate-400"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto p-4">
        {tab === "channel" && channelTab ? (
          <ChannelMembersTab room={room} />
        ) : (
          <OrgMembersTab
            room={room}
            viewerIsOwner={viewerIsOwner}
            syncSignal={syncSignal}
            onOpenDm={openDmAndClose}
          />
        )}
      </div>
    </dialog>
  );
}
