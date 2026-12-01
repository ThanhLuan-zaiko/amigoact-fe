"use client";

import { useSyncExternalStore } from "react";
import { badgeText } from "@/lib/chat";
import { chatBadge } from "@/lib/chatBadge";

// The total unread count on the "Tin nhắn" navigation item. "pill" trails the
// label in the side navigation; "corner" caps the icon of a bottom tab.
export default function ChatUnreadBadge({
  variant,
}: {
  variant: "pill" | "corner";
}) {
  const total = useSyncExternalStore(
    chatBadge.subscribe,
    chatBadge.getTotal,
    chatBadge.getServerTotal,
  );
  if (!total) {
    return null;
  }
  return (
    <span
      className={
        variant === "pill"
          ? "ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-sky-700 px-1.5 py-0.5 text-xs font-bold leading-none text-white dark:bg-sky-400 dark:text-sky-950"
          : "absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-sky-700 px-1 text-[0.625rem] font-bold leading-none text-white dark:border-slate-950 dark:bg-sky-400 dark:text-sky-950"
      }
    >
      <span className="sr-only">Chưa đọc: </span>
      {badgeText(total)}
    </span>
  );
}
