"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { IconType } from "react-icons";
import { secondsLeft } from "@/lib/accountLock";
import DialogCloseButton from "./DialogCloseButton";
import { mutedText, sectionTitle } from "./ui";

const TICK_MS = 250;

const TILES = {
  red: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400",
  amber:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400",
};

type CountdownNoticeProps = {
  // When the notice was raised, or null to keep it closed. A new value restarts it.
  shownAt: number | null;
  icon: IconType;
  tone: keyof typeof TILES;
  title: string;
  reason: string | null;
  // The words before the seconds, for example "Bạn sẽ được đăng xuất sau".
  countdownLead: string;
  // Called once: when the countdown ends, or on the X or Escape.
  onFinish: () => void;
};

// A platform decision the viewer must read: the reason stays on screen for a few seconds,
// then onFinish moves them on. Closing early only moves them on sooner.
export default function CountdownNotice({
  shownAt,
  icon: Icon,
  tone,
  title,
  reason,
  countdownLead,
  onFinish,
}: CountdownNoticeProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const finishRef = useRef(onFinish);
  const finished = useRef(false);
  const [left, setLeft] = useState(0);

  useEffect(() => {
    finishRef.current = onFinish;
  });

  function finish() {
    if (finished.current) {
      return;
    }
    finished.current = true;
    finishRef.current();
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: finish reads refs only.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (shownAt === null) {
      dialog?.close();
      return;
    }
    finished.current = false;
    setLeft(secondsLeft(shownAt, Date.now()));
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
    const timer = setInterval(() => {
      const remaining = secondsLeft(shownAt, Date.now());
      setLeft(remaining);
      if (remaining === 0) {
        clearInterval(timer);
        finish();
      }
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [shownAt]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        finish();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-slate-200 bg-white p-0 text-slate-900 shadow-sm backdrop:bg-slate-900/50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
    >
      {shownAt === null ? null : (
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-lg ${TILES[tone]}`}
            >
              <Icon />
            </span>
            <h2 id={titleId} className={`${sectionTitle} flex-1`}>
              {title}
            </h2>
            <DialogCloseButton onClick={finish} />
          </div>
          <div className="flex flex-col gap-1">
            <p className={mutedText}>Lý do</p>
            <p className="whitespace-pre-line break-words rounded-md border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-800 dark:bg-slate-900/70">
              {reason ?? "Không có lý do kèm theo."}
            </p>
          </div>
          <p className={mutedText} aria-live="polite">
            {countdownLead}{" "}
            <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {left}
            </span>{" "}
            giây.
          </p>
        </div>
      )}
    </dialog>
  );
}
