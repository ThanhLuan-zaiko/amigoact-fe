"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiChevronDown, FiChevronsUp, FiChevronUp } from "react-icons/fi";
import {
  badgeText,
  type ChatResult,
  type ChatRoom,
  continuesGroup,
  messageDay,
  messageRights,
} from "@/lib/chat";
import type { RoomCache } from "@/lib/chatEvents";
import { useTimeZone } from "../TimeZoneContext";
import { chipButton, mutedText } from "../ui";
import MessageBubble, { type BubbleHandlers } from "./MessageBubble";
import { useReadMarking } from "./useReadMarking";
import { useUnreadDivider } from "./useUnreadDivider";

type MessageListProps = BubbleHandlers & {
  room: ChatRoom;
  cache: RoomCache;
  viewerId: string;
  // The unread count captured when the room opened; the divider and its button use it.
  unreadCount: number;
  onLoadOlder: () => Promise<ChatResult> | null;
  // A message entered the viewport, so the read position may advance up to it.
  onAdvanceRead: (id: string) => void;
};

// Within this many pixels of the bottom, a new message scrolls the list down.
const STICK_DISTANCE = 120;
// Within this many pixels of the top, the next older page loads by itself.
const OLDER_DISTANCE = 80;

// Oldest at the top, newest at the bottom, with a chip for each new day.
export default function MessageList({
  room,
  cache,
  viewerId,
  unreadCount,
  onLoadOlder,
  onAdvanceRead,
  ...handlers
}: MessageListProps) {
  const timeZone = useTimeZone();
  const scrollRef = useRef<HTMLDivElement>(null);
  // The height before an older page was added, so the view stays on the same message.
  const anchorRef = useRef<number | null>(null);
  const stickRef = useRef(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [away, setAway] = useState(false);
  const { items } = cache;
  const oldestId = items[0]?.id;
  const newestId = items.at(-1)?.id;
  const newestMine = items.at(-1)?.author_id === viewerId;
  const group = room.kind !== "dm";

  // An older page keeps the view on the same message. A new message scrolls down when the
  // reader was already at the bottom, or when the reader sent it.
  useLayoutEffect(() => {
    const box = scrollRef.current;
    if (!box || oldestId === undefined || newestId === undefined) {
      return;
    }
    if (anchorRef.current !== null) {
      box.scrollTop += box.scrollHeight - anchorRef.current;
      anchorRef.current = null;
      return;
    }
    if (stickRef.current || newestMine) {
      box.scrollTop = box.scrollHeight;
    }
  }, [oldestId, newestId, newestMine]);

  // Pictures finish loading after the first scroll and make the list taller. A reader who
  // was at the bottom stays there.
  const listRef = useRef<HTMLOListElement>(null);
  const hasItems = items.length > 0;
  useEffect(() => {
    const box = scrollRef.current;
    const list = listRef.current;
    if (!box || !list || !hasItems) {
      return;
    }
    const observer = new ResizeObserver(() => {
      if (stickRef.current && anchorRef.current === null) {
        box.scrollTop = box.scrollHeight;
      }
    });
    observer.observe(list);
    observer.observe(box);
    return () => observer.disconnect();
  }, [hasItems]);

  async function loadOlder() {
    if (loadingOlder) {
      return;
    }
    const run = onLoadOlder();
    if (!run) {
      return;
    }
    anchorRef.current = scrollRef.current?.scrollHeight ?? null;
    setLoadingOlder(true);
    const result = await run;
    setLoadingOlder(false);
    if (!result.ok) {
      anchorRef.current = null;
    }
  }

  // Called after the scroll-keeping layout effects above, so the hook reads the settled
  // positions when it measures the divider.
  const unread = useUnreadDivider({
    items,
    count: unreadCount,
    viewerId,
    nextBefore: cache.nextBefore,
    loadingOlder,
    scrollRef,
    loadOlder,
  });

  useReadMarking({
    items,
    count: unreadCount,
    chainFromId: unread.firstId,
    scrollRef,
    listRef,
    onAdvanceRead,
  });

  function onScroll() {
    const box = scrollRef.current;
    if (!box) {
      return;
    }
    const fromBottom = box.scrollHeight - box.scrollTop - box.clientHeight;
    stickRef.current = fromBottom < STICK_DISTANCE;
    setAway(fromBottom > STICK_DISTANCE * 3);
    unread.checkVisible();
    if (box.scrollTop < OLDER_DISTANCE && cache.nextBefore) {
      loadOlder();
    }
  }

  function toBottom() {
    const box = scrollRef.current;
    box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }

  return (
    <div className="relative min-h-0 flex-1">
      {/* `relative` on the scroller itself, or the absolute `sr-only` text of own
          messages resolves higher up at its full-content depth and stretches the page. */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="relative flex h-full flex-col overflow-y-auto px-2 py-3 sm:px-4"
      >
        {cache.nextBefore ? (
          <button
            type="button"
            onClick={loadOlder}
            disabled={loadingOlder}
            className={`${chipButton} mb-3 self-center disabled:opacity-50`}
          >
            <FiChevronsUp aria-hidden="true" />
            {loadingOlder ? "Đang tải…" : "Tin cũ hơn"}
          </button>
        ) : null}
        {items.length === 0 ? (
          <p className={`${mutedText} m-auto px-4 text-center`}>
            Chưa có tin nhắn nào. Hãy gửi lời chào đầu tiên!
          </p>
        ) : (
          <ol
            ref={listRef}
            aria-label="Tin nhắn"
            className="mt-auto flex flex-col"
          >
            {items.map((message, index) => {
              const previous = items[index - 1];
              const day = messageDay(message.created_at, timeZone);
              const newDay =
                !previous || messageDay(previous.created_at, timeZone) !== day;
              return (
                <Fragment key={message.id}>
                  {newDay ? (
                    <li aria-hidden="true" className="my-3 flex justify-center">
                      <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        {day}
                      </span>
                    </li>
                  ) : null}
                  {unread.firstId === message.id ? (
                    <li
                      ref={unread.dividerRef}
                      className="my-3 flex justify-center"
                    >
                      <span className="rounded-full border border-sky-700 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 dark:border-sky-400 dark:bg-sky-950/40 dark:text-sky-400">
                        Tin nhắn chưa đọc
                      </span>
                    </li>
                  ) : null}
                  <MessageBubble
                    message={message}
                    compact={
                      !newDay && continuesGroup(previous, message, timeZone)
                    }
                    mine={message.author_id === viewerId}
                    group={group}
                    rights={messageRights(message, room, viewerId)}
                    {...handlers}
                  />
                </Fragment>
              );
            })}
          </ol>
        )}
      </div>
      {unread.showJump ? (
        <button
          type="button"
          onClick={unread.jump}
          disabled={unread.seeking}
          aria-label="Cuộn tới tin chưa đọc"
          title="Cuộn tới tin chưa đọc"
          aria-busy={unread.seeking}
          className={`absolute right-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-sky-700 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:text-sky-400 ${away ? "bottom-16" : "bottom-4"}`}
        >
          <FiChevronUp aria-hidden="true" />
          {room.unread > 0 ? (
            <span
              aria-hidden="true"
              className="absolute -top-1.5 -right-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-sky-700 px-1.5 py-0.5 text-xs leading-none font-bold text-white dark:bg-sky-400 dark:text-sky-950"
            >
              {badgeText(room.unread)}
            </span>
          ) : null}
        </button>
      ) : null}
      {away ? (
        <button
          type="button"
          onClick={toBottom}
          aria-label="Xuống tin mới nhất"
          title="Xuống tin mới nhất"
          className="absolute right-4 bottom-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-teal-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:text-teal-400"
        >
          <FiChevronDown aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
