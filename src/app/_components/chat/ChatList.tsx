"use client";

import { useState } from "react";
import { FiEdit, FiHash, FiMessageCircle, FiSearch, FiX } from "react-icons/fi";
import type { ChatOrgAccess, ChatResult, ChatRoom } from "@/lib/chat";
import {
  filterRooms,
  INBOX_FILTERS,
  type InboxFilter,
  totalUnread,
} from "@/lib/messenger";
import { type TypingMap, typingText } from "@/lib/typing";
import {
  iconButton,
  inputField,
  mutedText,
  segmentActive,
  segmentIdle,
  segmentItem,
} from "../ui";
import ChatListRow from "./ChatListRow";
import CreateChannelDialog from "./CreateChannelDialog";
import NewChatDialog from "./NewChatDialog";

type ChatListProps = {
  rooms: ChatRoom[];
  orgs: ChatOrgAccess[];
  typing: TypingMap;
  activeId: string | null;
  viewerId: string;
  onSelect: (roomId: string) => void;
  onOpenDm: (slug: string, userId: string) => Promise<ChatResult>;
  onCreatedChannel: (roomId: string) => void;
};

// The left column: search, filters, and every conversation, newest activity first.
export default function ChatList({
  rooms,
  orgs,
  typing,
  activeId,
  viewerId,
  onSelect,
  onOpenDm,
  onCreatedChannel,
}: ChatListProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<InboxFilter>("all");
  const [orgId, setOrgId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [creating, setCreating] = useState(false);
  const shown = filterRooms(rooms, filter, query, orgs, orgId);
  const unread = totalUnread(rooms);
  const ownsOrg = orgs.some((org) => org.viewer_is_owner);
  // The owned tab only makes sense with an owned organization, and the picker
  // only when there is something to choose.
  const tabs = ownsOrg
    ? INBOX_FILTERS
    : INBOX_FILTERS.filter((item) => item.value !== "mine");
  const canCreate = orgs.some((org) => org.can_create_channels);
  const filteredOrg = orgs.find((org) => org.id === orgId);

  return (
    <nav aria-label="Cuộc trò chuyện" className="flex h-full min-h-0 flex-col">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <h1 className="flex flex-1 items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <FiMessageCircle aria-hidden="true" />
            Tin nhắn
          </h1>
          {canCreate ? (
            <button
              type="button"
              onClick={() => setCreating(true)}
              aria-label="Tạo kênh"
              title="Tạo kênh"
              className={iconButton}
            >
              <FiHash aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setComposing(true)}
            aria-label="Tin nhắn mới"
            title="Tin nhắn mới"
            className={iconButton}
          >
            <FiEdit aria-hidden="true" />
          </button>
        </div>
        <div className="relative">
          <FiSearch
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Tìm cuộc trò chuyện"
            placeholder="Tìm kiếm"
            className={`${inputField} py-2 pr-9 pl-9`}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Xóa tìm kiếm"
              title="Xóa tìm kiếm"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
            >
              <FiX aria-hidden="true" />
            </button>
          ) : null}
        </div>
        {orgs.length > 1 ? (
          <select
            value={orgId ?? ""}
            onChange={(event) => setOrgId(event.target.value || null)}
            aria-label="Lọc theo tổ chức"
            className={`${inputField} py-1.5 text-sm`}
          >
            <option value="">Mọi tổ chức</option>
            {orgs.some((org) => org.viewer_is_owner) ? (
              <optgroup label="Tổ chức của tôi">
                {orgs
                  .filter((org) => org.viewer_is_owner)
                  .map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
              </optgroup>
            ) : null}
            {orgs.some((org) => !org.viewer_is_owner) ? (
              <optgroup label="Đã tham gia">
                {orgs
                  .filter((org) => !org.viewer_is_owner)
                  .map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
              </optgroup>
            ) : null}
          </select>
        ) : null}
        <div
          role="tablist"
          aria-label="Lọc cuộc trò chuyện"
          className="flex gap-1 overflow-x-auto [scrollbar-width:none]"
        >
          {tabs.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={`${segmentItem} px-2 py-1 text-xs sm:px-2 ${filter === item.value ? segmentActive : segmentIdle}`}
            >
              {item.label}
              {item.value === "unread" && unread > 0 ? ` (${unread})` : null}
            </button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? (
        <p className={`${mutedText} p-6 text-center`}>
          {rooms.length === 0
            ? "Tham gia một tổ chức để bắt đầu trò chuyện."
            : "Không có cuộc trò chuyện phù hợp."}
        </p>
      ) : (
        <ul className="relative flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2">
          {/* `relative` on the scroller because rows hold absolute `sr-only` text:
              without a positioned ancestor it resolves against the body at its
              full-content depth, and the page itself scrolls below the messenger. */}
          {shown.map((room) => (
            <ChatListRow
              key={room.room_id}
              room={room}
              typing={typingText(typing[room.room_id], room.kind)}
              active={room.room_id === activeId}
              viewerId={viewerId}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
      {composing ? (
        <NewChatDialog
          onClose={() => setComposing(false)}
          onPick={async (slug, userId) => {
            const result = await onOpenDm(slug, userId);
            if (result.ok) {
              setComposing(false);
            }
            return result;
          }}
        />
      ) : null}
      {creating ? (
        <CreateChannelDialog
          orgs={orgs}
          initialSlug={filteredOrg?.slug ?? null}
          onClose={() => setCreating(false)}
          onCreated={(roomId) => {
            setCreating(false);
            onCreatedChannel(roomId);
          }}
        />
      ) : null}
    </nav>
  );
}
