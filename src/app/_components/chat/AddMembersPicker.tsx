"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { FiX } from "react-icons/fi";
import { addChannelMembers, loadContacts } from "@/app/_actions/chat";
import { attempt, type ChatContact, type ChatRoom } from "@/lib/chat";
import { foldText } from "@/lib/messenger";
import {
  iconButton,
  inputField,
  mutedText,
  secondaryButton,
  sectionTitle,
} from "../ui";
import ChatAvatar from "./ChatAvatar";

type AddMembersPickerProps = {
  room: ChatRoom;
  existing: string[];
  onClose: () => void;
  onAdded: () => void;
  onError: (error: string | null) => void;
};

// Picks organization members who are not in the channel yet. Contacts arrive once
// for every shared organization, so they are filtered to the channel's own.
export default function AddMembersPicker({
  room,
  existing,
  onClose,
  onAdded,
  onError,
}: AddMembersPickerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [contacts, setContacts] = useState<ChatContact[] | null>(null);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    dialogRef.current?.showModal();
    let active = true;
    attempt(() => loadContacts()).then((result) => {
      if (active) {
        setContacts(result.ok ? result.data : []);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const needle = foldText(query.trim());
  const left = (contacts ?? []).filter(
    (person) =>
      person.org.id === room.org.id &&
      !existing.includes(person.user_id) &&
      (!needle || foldText(person.full_name).includes(needle)),
  );

  function toggle(userId: string) {
    setPicked((previous) =>
      previous.includes(userId)
        ? previous.filter((id) => id !== userId)
        : [...previous, userId],
    );
  }

  function submit() {
    startTransition(async () => {
      const result = await attempt(() =>
        addChannelMembers(room.room_id, picked),
      );
      if (result.ok) {
        onAdded();
      } else {
        onError(result.error);
        onClose();
      }
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Thêm người vào kênh"
      onClose={onClose}
      className="m-auto max-h-[80dvh] w-[calc(100%-2rem)] max-w-md flex-col rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-sm backdrop:bg-slate-900/50 open:flex dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="flex items-center gap-2 border-b border-slate-200 p-4 dark:border-slate-800">
        <h2 className={`${sectionTitle} flex-1`}>Thêm người</h2>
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
      <div className="flex min-h-0 flex-col gap-2 p-4">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Tìm thành viên"
          placeholder="Tìm theo tên"
          className={inputField}
        />
        <div className="max-h-64 overflow-y-auto">
          {contacts === null ? (
            <p className={mutedText}>Đang tải…</p>
          ) : left.length === 0 ? (
            <p className={mutedText}>Không còn ai để thêm.</p>
          ) : (
            <ul>
              {left.map((person) => (
                <li key={person.user_id}>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-900/60">
                    <input
                      type="checkbox"
                      checked={picked.includes(person.user_id)}
                      onChange={() => toggle(person.user_id)}
                      className="h-4 w-4 accent-teal-700 dark:accent-teal-400"
                    />
                    <ChatAvatar
                      name={person.full_name}
                      url={person.avatar_url}
                      size="sm"
                    />
                    <span className="truncate text-sm">{person.full_name}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          type="button"
          onClick={submit}
          disabled={pending || picked.length === 0}
          className={secondaryButton}
        >
          {pending
            ? "Đang thêm…"
            : `Thêm ${picked.length > 0 ? `(${picked.length})` : ""}`}
        </button>
      </div>
    </dialog>
  );
}
