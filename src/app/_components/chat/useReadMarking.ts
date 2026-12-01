"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";
import type { ChatMessage } from "@/lib/chat";
import { advanceReadCursor } from "@/lib/chatReadState";

type ReadMarkingParams = {
  items: ChatMessage[];
  // The unread count captured when the room opened, and the divider boundary of the
  // opening. While the count is positive the chain starts at the boundary, so the read
  // position cannot jump over unseen messages.
  count: number;
  chainFromId: string | null;
  scrollRef: RefObject<HTMLDivElement | null>;
  listRef: RefObject<HTMLOListElement | null>;
  onAdvanceRead: (id: string) => void;
};

// The messages that entered the viewport at least once decide how far the room is read:
// the position cannot jump over a message that was never seen, so an opening with unread
// messages above the viewport keeps them unread until they are actually read.
export function useReadMarking({
  items,
  count,
  chainFromId,
  scrollRef,
  listRef,
  onAdvanceRead,
}: ReadMarkingParams) {
  const seenRef = useRef<Set<string>>(new Set());
  const observerRef = useRef<IntersectionObserver | null>(null);

  const reportRead = useCallback(() => {
    // Until the chain start loads there is no contiguous path, and nothing can be marked
    // without skipping unseen messages.
    if (count > 0 && !chainFromId) {
      return;
    }
    const cursor = advanceReadCursor(
      items,
      seenRef.current,
      count > 0 ? chainFromId : null,
    );
    if (cursor) {
      onAdvanceRead(cursor);
    }
  }, [items, count, chainFromId, onAdvanceRead]);
  const reportReadRef = useRef(reportRead);
  useEffect(() => {
    reportReadRef.current = reportRead;
  });

  useEffect(() => {
    const box = scrollRef.current;
    if (!box) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        let added = false;
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          const id = (entry.target as HTMLElement).dataset.messageId;
          if (id && !seenRef.current.has(id)) {
            seenRef.current.add(id);
            added = true;
          }
        }
        if (added) {
          reportReadRef.current();
        }
      },
      { root: box },
    );
    observerRef.current = observer;
    return () => {
      observer.disconnect();
      observerRef.current = null;
    };
  }, [scrollRef]);

  // New message elements register as pages arrive and messages come in. Elements that are
  // already visible report their first intersection to the observer by themselves.
  useEffect(() => {
    const list = listRef.current;
    const observer = observerRef.current;
    if (!list || !observer || items.length === 0) {
      return;
    }
    for (const element of list.querySelectorAll("[data-message-id]")) {
      observer.observe(element);
    }
  }, [items, listRef]);

  // The chain start resolves after the pages settle, possibly without a new intersection,
  // and the cursor extends over messages the reader already saw when new ones arrive.
  useEffect(() => {
    reportRead();
  }, [reportRead]);
}
