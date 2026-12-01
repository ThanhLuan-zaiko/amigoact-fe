"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { FiX } from "react-icons/fi";
import { createChannel, loadContacts } from "@/app/_actions/chat";
import {
  attempt,
  type ChatContact,
  type ChatOrgAccess,
  type ChatResult,
} from "@/lib/chat";
import { foldText } from "@/lib/messenger";
import {
  fieldLabel,
  iconButton,
  inputField,
  mutedText,
  primaryButton,
  sectionTitle,
} from "../ui";
import ChatAvatar from "./ChatAvatar";

type CreateChannelDialogProps = {
  orgs: ChatOrgAccess[];
  // The organization filter of the list, preselected when channels may be created there.
  initialSlug: string | null;
  onClose: () => void;
  onCreated: (roomId: string) => void;
};

type Contacts =
  | { status: "loading" }
  | { status: "ready"; items: ChatContact[] }
  | { status: "failed" };

// Creates a channel in one of the organizations where the viewer holds channels.create.
// A restricted channel also picks its first members from the contacts of that organization.
export default function CreateChannelDialog({
  orgs,
  initialSlug,
  onClose,
  onCreated,
}: CreateChannelDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const allowed = orgs.filter((org) => org.can_create_channels);
  const [slug, setSlug] = useState(
    allowed.some((org) => org.slug === initialSlug)
      ? (initialSlug as string)
      : (allowed[0]?.slug ?? ""),
  );
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [visibility, setVisibility] = useState<"open" | "restricted">("open");
  const [members, setMembers] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [contacts, setContacts] = useState<Contacts>({ status: "loading" });
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    if (visibility !== "restricted") {
      return;
    }
    let active = true;
    setContacts({ status: "loading" });
    attempt(() => loadContacts()).then((result) => {
      if (!active) {
        return;
      }
      setContacts(
        result.ok
          ? { status: "ready", items: result.data }
          : { status: "failed" },
      );
    });
    return () => {
      active = false;
    };
  }, [visibility]);

  const needle = foldText(query.trim());
  const people =
    contacts.status === "ready"
      ? contacts.items.filter(
          (item) =>
            item.org.slug === slug &&
            (!needle || foldText(item.full_name).includes(needle)),
        )
      : [];

  function toggle(userId: string) {
    setMembers((previous) =>
      previous.includes(userId)
        ? previous.filter((id) => id !== userId)
        : [...previous, userId],
    );
  }

  function submit() {
    startTransition(async () => {
      const result: ChatResult<{ id: string }> = await attempt(() =>
        createChannel(slug, name, topic, visibility, members),
      );
      if (result.ok) {
        onCreated(result.data.id);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Tạo kênh"
      onClose={onClose}
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md flex-col rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-sm backdrop:bg-slate-900/50 open:flex dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="flex items-center gap-2 border-b border-slate-200 p-4 dark:border-slate-800">
        <h2 className={`${sectionTitle} flex-1`}>Tạo kênh</h2>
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
      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto p-4">
        <label className="flex flex-col gap-1">
          <span className={fieldLabel}>Tổ chức</span>
          <select
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setMembers([]);
            }}
            className={inputField}
          >
            {allowed.map((org) => (
              <option key={org.id} value={org.slug}>
                {org.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className={fieldLabel}>Tên kênh</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={40}
            required
            placeholder="Ví dụ: Hậu cần"
            className={inputField}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className={fieldLabel}>Chủ đề (không bắt buộc)</span>
          <input
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            maxLength={200}
            className={inputField}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className={fieldLabel}>Loại kênh</span>
          <select
            value={visibility}
            onChange={(event) =>
              setVisibility(event.target.value as "open" | "restricted")
            }
            className={inputField}
          >
            <option value="open">Kênh mở</option>
            <option value="restricted">Kênh giới hạn</option>
          </select>
        </label>
        {visibility === "restricted" ? (
          <div className="flex min-h-0 flex-col gap-2">
            <span className={fieldLabel}>Thành viên ban đầu</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Tìm thành viên"
              placeholder="Tìm theo tên"
              className={inputField}
            />
            <div className="max-h-48 overflow-y-auto rounded-md border border-slate-200 dark:border-slate-800">
              {contacts.status === "loading" ? (
                <p className={`${mutedText} p-3`}>Đang tải…</p>
              ) : contacts.status === "failed" || people.length === 0 ? (
                <p className={`${mutedText} p-3`}>
                  {contacts.status === "failed"
                    ? "Không tải được danh bạ."
                    : "Không có thành viên phù hợp."}
                </p>
              ) : (
                <ul>
                  {people.map((person) => (
                    <li key={person.user_id}>
                      <label className="flex cursor-pointer items-center gap-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-900/60">
                        <input
                          type="checkbox"
                          checked={members.includes(person.user_id)}
                          onChange={() => toggle(person.user_id)}
                          className="h-4 w-4 accent-teal-700 dark:accent-teal-400"
                        />
                        <ChatAvatar
                          name={person.full_name}
                          url={person.avatar_url}
                          size="sm"
                        />
                        <span className="truncate text-sm">
                          {person.full_name}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className={`${mutedText} text-xs`}>
              Bạn luôn là thành viên của kênh mình tạo.
            </p>
          </div>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        ) : null}
        <button
          type="button"
          onClick={submit}
          disabled={pending || !name.trim() || !slug}
          className={primaryButton}
        >
          {pending ? "Đang tạo…" : "Tạo kênh"}
        </button>
      </div>
    </dialog>
  );
}
