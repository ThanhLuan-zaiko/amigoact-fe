"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ChatMessage } from "@/lib/chat";
import { firstUnreadId } from "@/lib/chatReadState";

type UnreadDividerParams = {
  items: ChatMessage[];
  // The unread count captured when the room opened. Zero means no divider and no button.
  count: number;
  viewerId: string;
  nextBefore: string | null;
  loadingOlder: boolean;
  scrollRef: RefObject<HTMLDivElement | null>;
  loadOlder: () => void;
};

// The divider where the unread messages of this opening start, and the button that scrolls
// to it. The boundary is the first of the count newest messages by other people, frozen once
// the loaded messages reach it, so messages arriving later do not move it. The caller places
// this hook after its scroll-keeping layout effects, so the visibility check measures the
// settled positions.
export function useUnreadDivider({
  items,
  count,
  viewerId,
  nextBefore,
  loadingOlder,
  scrollRef,
  loadOlder,
}: UnreadDividerParams) {
  const [firstId, setFirstId] = useState<string | null>(null);
  const [seeking, setSeeking] = useState(false);
  const [visible, setVisible] = useState(false);
  const dividerRef = useRef<HTMLLIElement | null>(null);
  // The oldest loaded message when the last seek page was asked for. A page that adds
  // nothing (a failure, or a count that the history cannot reach) ends the seek.
  const seekMarkRef = useRef<string | null>(null);

  // Freeze the boundary once the loaded messages reach it, derived during render so the
  // first paint already carries the divider. A boundary beyond the first page is found as
  // older pages arrive, by scrolling up or by the seek.
  if (!firstId && count > 0) {
    const found = firstUnreadId(items, count, viewerId);
    if (found) {
      setFirstId(found);
    }
  }

  const checkVisible = useCallback(() => {
    const box = scrollRef.current;
    const el = dividerRef.current;
    if (!box || !el) {
      setVisible(false);
      return;
    }
    const boxRect = box.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setVisible(elRect.bottom > boxRect.top && elRect.top < boxRect.bottom);
  }, [scrollRef]);

  // Loading older pages and pinning move the divider without a scroll event. A deleted
  // boundary message takes the divider with it.
  useLayoutEffect(() => {
    if (!firstId || !items.some((message) => message.id === firstId)) {
      setVisible(false);
      return;
    }
    checkVisible();
  }, [checkVisible, items, firstId]);

  const scrollToDivider = useCallback(() => {
    const box = scrollRef.current;
    const el = dividerRef.current;
    if (!box || !el) {
      return;
    }
    const top =
      box.scrollTop +
      el.getBoundingClientRect().top -
      box.getBoundingClientRect().top -
      8;
    box.scrollTo({ top, behavior: "smooth" });
  }, [scrollRef]);

  // The seek: one older page at a time until the boundary is loaded. The boundary is
  // counted again here rather than read from firstId, so the page that carries it is the
  // last one asked for. That page ends the loading, and the scroll effect below ends the
  // seek once the divider is rendered.
  useEffect(() => {
    if (!seeking || loadingOlder) {
      return;
    }
    if (firstUnreadId(items, count, viewerId)) {
      return;
    }
    if (!nextBefore) {
      setSeeking(false);
      return;
    }
    const oldest = items[0]?.id ?? null;
    if (seekMarkRef.current !== null && seekMarkRef.current === oldest) {
      setSeeking(false);
      return;
    }
    seekMarkRef.current = oldest;
    loadOlder();
  }, [seeking, loadingOlder, count, viewerId, nextBefore, items, loadOlder]);

  // The divider enters the document with the render that first carries firstId, so its
  // element is there when this scrolls.
  useEffect(() => {
    if (seeking && firstId) {
      scrollToDivider();
      setSeeking(false);
    }
  }, [seeking, firstId, scrollToDivider]);

  function jump() {
    if (firstId) {
      scrollToDivider();
    } else if (count > 0 && !seeking) {
      seekMarkRef.current = null;
      setSeeking(true);
    }
  }

  return {
    firstId,
    dividerRef,
    seeking,
    showJump: count > 0 && !visible,
    jump,
    checkVisible,
  };
}
