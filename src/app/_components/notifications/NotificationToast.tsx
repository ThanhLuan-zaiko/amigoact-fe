"use client";

import { useEffect } from "react";
import { FiBell } from "react-icons/fi";
import {
  describeNotification,
  type NotificationItem,
} from "@/lib/notifications";
import DialogCloseButton from "../DialogCloseButton";

// How long a new notification stays on screen.
export const TOAST_MS = 5000;

type ToastProps = {
  item: NotificationItem;
  onOpen: (item: NotificationItem) => void;
  onClose: () => void;
};

// A new notification at the bottom center of the screen. It sits above the phone
// navigation bar, opens the notification's page on click, and leaves on its own.
export default function NotificationToast({
  item,
  onOpen,
  onClose,
}: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, TOAST_MS);
    return () => clearTimeout(timer);
  }, [onClose]);

  const view = describeNotification(item);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-16 z-30 flex justify-center px-3 md:bottom-6 print:hidden">
      <div className="pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => onOpen(item)}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-md p-1 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-teal-700 dark:hover:bg-slate-800 dark:focus-visible:outline-teal-400"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400">
            <FiBell aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {view.text}
            </span>
            {view.detail ? (
              <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                {view.detail}
              </span>
            ) : null}
          </span>
        </button>
        <DialogCloseButton onClick={onClose} />
      </div>
    </div>
  );
}
