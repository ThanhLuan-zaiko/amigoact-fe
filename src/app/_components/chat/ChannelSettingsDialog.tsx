"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { FiArchive, FiX } from "react-icons/fi";
import { archiveChannel } from "@/app/_actions/chat";
import { attempt, type ChatRoom } from "@/lib/chat";
import ConfirmDialog from "../ConfirmDialog";
import { dangerButton, iconButton, mutedText, sectionTitle } from "../ui";

type ChannelSettingsDialogProps = {
  room: ChatRoom;
  onClose: () => void;
  // The channel was archived: the conversation closes and the inbox reloads.
  onArchived: () => void;
};

// The settings of a channel for its managers: archiving. The members of a
// restricted channel live in the "Kênh" tab of the members dialog now.
export default function ChannelSettingsDialog({
  room,
  onClose,
  onArchived,
}: ChannelSettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [archiving, setArchiving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  function confirmArchive() {
    startTransition(async () => {
      const result = await attempt(() => archiveChannel(room.room_id));
      if (result.ok) {
        onArchived();
      } else {
        setError(result.error);
        setArchiving(false);
      }
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={`Cài đặt kênh ${room.name}`}
      onClose={onClose}
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md flex-col rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-sm backdrop:bg-slate-900/50 open:flex dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="flex items-center gap-2 border-b border-slate-200 p-4 dark:border-slate-800">
        <h2 className={`${sectionTitle} flex-1`}>Kênh {room.name}</h2>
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
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-4">
        {error ? (
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        ) : null}
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Lưu trữ kênh</h3>
          <p className={`${mutedText} text-xs`}>
            Kênh lưu trữ không còn trong hộp thư và không gửi thêm được tin.
          </p>
          <button
            type="button"
            onClick={() => setArchiving(true)}
            className={dangerButton}
          >
            <FiArchive aria-hidden="true" />
            Lưu trữ kênh
          </button>
        </section>
      </div>
      {archiving ? (
        <ConfirmDialog
          open
          title={`Lưu trữ kênh ${room.name}?`}
          confirmLabel="Lưu trữ kênh"
          confirmIcon={<FiArchive aria-hidden="true" />}
          pending={pending}
          onConfirm={confirmArchive}
          onClose={() => setArchiving(false)}
        >
          <p>
            Kênh lưu trữ không còn trong hộp thư và không gửi thêm được tin.
            Lịch sử trò chuyện vẫn đọc được.
          </p>
        </ConfirmDialog>
      ) : null}
    </dialog>
  );
}
