"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiMaximize2, FiX } from "react-icons/fi";

const SIZE = 192;

type QrPresentButtonProps = {
  src: string;
  manualCode: string | null;
  title: string | null;
  closesAt: string | null;
};

function QrPresentDialog({
  src,
  manualCode,
  title,
  closesAt,
  onClose,
}: QrPresentButtonProps & { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  // Always white, in both themes: a camera reads a bright screen best, so the
  // presentation surface stays light like a printed sheet.
  return (
    <dialog
      ref={dialogRef}
      aria-label="Trình chiếu mã QR điểm danh"
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-white p-0 text-slate-900 backdrop:bg-slate-950/60 open:flex open:flex-col"
    >
      <div className="flex items-center gap-2 p-3">
        <div className="flex min-w-0 flex-1 flex-col px-1">
          {title ? (
            <p className="truncate text-sm font-semibold">{title}</p>
          ) : null}
          {closesAt ? (
            <p className="text-sm text-slate-500">Đóng lúc {closesAt}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          title="Đóng"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
        >
          <FiX aria-hidden="true" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 px-4 pb-10">
        <Image
          src={src}
          alt="Mã QR điểm danh"
          width={SIZE}
          height={SIZE}
          unoptimized
          className="size-[min(80vmin,40rem)]"
        />
        {manualCode ? (
          <div className="flex flex-col items-center gap-1">
            <p className="text-sm font-medium text-slate-500">Mã nhập tay</p>
            <p className="font-mono text-5xl font-extrabold tracking-widest">
              {manualCode}
            </p>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}

// The session QR on the management card. One tap opens the presentation
// dialog: the code as large as the screen allows, for the organizer to hold
// up at the check-in desk.
export default function QrPresentButton(props: QrPresentButtonProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Trình chiếu mã QR"
        title="Trình chiếu mã QR"
        className="relative shrink-0 cursor-zoom-in rounded-md border border-slate-200 transition-colors hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-slate-800 dark:hover:border-teal-400 dark:focus-visible:outline-teal-400"
      >
        <Image
          src={props.src}
          alt="Mã QR điểm danh"
          width={SIZE}
          height={SIZE}
          unoptimized
          className="rounded-md"
        />
        <span
          aria-hidden="true"
          className="absolute right-1 bottom-1 flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-xs text-slate-700"
        >
          <FiMaximize2 aria-hidden="true" />
        </span>
      </button>
      {open ? <QrPresentDialog {...props} onClose={close} /> : null}
    </>
  );
}
