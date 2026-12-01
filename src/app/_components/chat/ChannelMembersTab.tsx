"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { FiUserMinus, FiUserPlus } from "react-icons/fi";
import { listChannelMembers, removeChannelMember } from "@/app/_actions/chat";
import { attempt, type ChannelMember, type ChatRoom } from "@/lib/chat";
import ConfirmDialog from "../ConfirmDialog";
import { iconButton, mutedText, secondaryButton } from "../ui";
import AddMembersPicker from "./AddMembersPicker";
import ChatAvatar from "./ChatAvatar";

type Members =
  | { status: "loading" }
  | { status: "ready"; items: ChannelMember[] }
  | { status: "failed"; error: string };

// The members of a restricted channel for its managers: the list with a remove
// button each, and the "Thêm người" picker. Lives in the "Kênh" tab of the
// members dialog.
export default function ChannelMembersTab({ room }: { room: ChatRoom }) {
  const [members, setMembers] = useState<Members>({ status: "loading" });
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<ChannelMember | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const reload = useCallback(() => {
    startTransition(async () => {
      const result = await attempt(() => listChannelMembers(room.room_id));
      setMembers(
        result.ok
          ? { status: "ready", items: result.data }
          : { status: "failed", error: result.error },
      );
    });
  }, [room.room_id]);

  // The member list loads once when the tab opens; reload() refreshes it after edits.
  useEffect(() => {
    reload();
  }, [reload]);

  function confirmRemove() {
    if (!removing) {
      return;
    }
    startTransition(async () => {
      const result = await attempt(() =>
        removeChannelMember(room.room_id, removing.user_id),
      );
      if (result.ok) {
        setRemoving(null);
        reload();
      } else {
        setError(result.error);
        setRemoving(null);
      }
    });
  }

  return (
    <section className="flex min-h-0 flex-col gap-2">
      <div className="flex items-center gap-2">
        <h3 className="flex-1 text-sm font-semibold">Thành viên kênh</h3>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className={`${secondaryButton} px-2 py-1 text-xs`}
        >
          <FiUserPlus aria-hidden="true" />
          Thêm người
        </button>
      </div>
      {members.status === "loading" ? (
        <p className={mutedText}>Đang tải…</p>
      ) : members.status === "failed" ? (
        <p className="text-sm text-red-700 dark:text-red-400">
          {members.error}
        </p>
      ) : members.items.length === 0 ? (
        <p className={mutedText}>Kênh chưa có thành viên nào.</p>
      ) : (
        <ul className="flex max-h-64 flex-col gap-0.5 overflow-y-auto">
          {members.items.map((member) => (
            <li
              key={member.user_id}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5"
            >
              <ChatAvatar
                name={member.full_name}
                url={member.avatar_url}
                size="sm"
              />
              <span className="min-w-0 flex-1 truncate text-sm">
                {member.full_name}
              </span>
              <button
                type="button"
                onClick={() => setRemoving(member)}
                aria-label={`Xóa ${member.full_name} khỏi kênh`}
                title={`Xóa ${member.full_name} khỏi kênh`}
                className={`${iconButton} h-8 w-8 border-transparent`}
              >
                <FiUserMinus aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {error ? (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      ) : null}
      {adding ? (
        <AddMembersPicker
          room={room}
          existing={
            members.status === "ready"
              ? members.items.map((member) => member.user_id)
              : []
          }
          onClose={() => setAdding(false)}
          onAdded={() => {
            setAdding(false);
            reload();
          }}
          onError={setError}
        />
      ) : null}
      {removing ? (
        <ConfirmDialog
          open
          title={`Xóa ${removing.full_name} khỏi kênh?`}
          confirmLabel="Xóa khỏi kênh"
          confirmIcon={<FiUserMinus aria-hidden="true" />}
          pending={pending}
          onConfirm={confirmRemove}
          onClose={() => setRemoving(null)}
        >
          <p>
            {removing.full_name} không xem hay nhắn trong kênh này nữa. Thêm lại
            được bất cứ lúc nào.
          </p>
        </ConfirmDialog>
      ) : null}
    </section>
  );
}
