"use client";

import Link from "next/link";
import { FiEdit2, FiEye, FiEyeOff, FiTrash2 } from "react-icons/fi";
import { TbPin, TbPinnedOff } from "react-icons/tb";
import { deletePost, setHidden, setPinned } from "@/app/_actions/posts";
import {
  POST_DELETE_REASONS,
  POST_HIDE_REASONS,
} from "@/lib/moderationReasons";
import { postPath } from "@/lib/posts";
import Caption from "../Caption";
import ActionButton from "../organizations/ActionButton";
import ReasonAction from "../ReasonAction";
import type { Post } from "../types";
import { captionButton, iconButton } from "../ui";
import ConfirmAction from "./ConfirmAction";

// The controls of a post. Each one shows only when the backend says this viewer
// may use it. `inline` sits in the footer of a list card instead of its own row.
export default function PostActions({
  post,
  inline = false,
}: {
  post: Post;
  inline?: boolean;
}) {
  const { viewer } = post;
  const isDraft = post.status === "draft";
  if (
    !viewer.can_edit &&
    !viewer.can_delete &&
    !viewer.can_pin &&
    !viewer.can_hide
  ) {
    return null;
  }
  const back = isDraft ? `${postPath(post.slug)}/drafts` : postPath(post.slug);

  // Words under the icons on the post page; a list card keeps bare icons.
  const button = inline ? iconButton : captionButton;
  const caption = (word: string) => (inline ? null : <Caption>{word}</Caption>);
  const word = (text: string) => (inline ? undefined : text);

  return (
    <div
      className={
        inline
          ? "flex items-center gap-1"
          : "flex flex-wrap items-start gap-2 border-t border-slate-200 pt-3 dark:border-slate-800"
      }
    >
      {viewer.can_edit ? (
        <Link
          href={`${postPath(post.slug, post.id)}/edit`}
          aria-label="Sửa bài"
          title="Sửa bài"
          className={button}
        >
          <FiEdit2 aria-hidden="true" />
          {caption("Sửa")}
        </Link>
      ) : null}
      {viewer.can_pin ? (
        <ActionButton
          action={setPinned.bind(null, post.slug, post.id, !post.pinned)}
          label={post.pinned ? "Bỏ ghim" : "Ghim bài"}
          className={button}
        >
          {post.pinned ? (
            <TbPinnedOff aria-hidden="true" />
          ) : (
            <TbPin aria-hidden="true" />
          )}
          {caption(post.pinned ? "Bỏ ghim" : "Ghim")}
        </ActionButton>
      ) : null}
      {viewer.can_hide && post.hidden ? (
        <ActionButton
          action={setHidden.bind(null, post.slug, post.id, false)}
          label="Hiện lại bài"
          className={button}
        >
          <FiEye aria-hidden="true" />
          {caption("Hiện lại")}
        </ActionButton>
      ) : null}
      {viewer.can_hide && !post.hidden ? (
        <ReasonAction
          action={setHidden.bind(null, post.slug, post.id, true)}
          label="Ẩn khỏi bảng tin"
          caption={word("Ẩn")}
          icon={<FiEyeOff aria-hidden="true" />}
          title="Ẩn bài khỏi bảng tin?"
          confirmLabel="Ẩn bài"
          presets={POST_HIDE_REASONS}
          readerHint="Ai đang đọc bài sẽ thấy lý do này."
        >
          <p>
            Chỉ ban quản trị còn thấy bài. Bạn có thể hiện lại bất cứ lúc nào.
          </p>
        </ReasonAction>
      ) : null}
      {viewer.can_delete && !isDraft && !viewer.can_edit ? (
        <ReasonAction
          action={deletePost.bind(null, post.slug, post.id, back)}
          label="Xóa bài"
          caption={word("Xóa")}
          icon={<FiTrash2 aria-hidden="true" />}
          title="Chuyển bài của thành viên vào thùng rác?"
          confirmLabel="Chuyển vào thùng rác"
          presets={POST_DELETE_REASONS}
          readerHint="Ai đang đọc bài sẽ thấy lý do này."
        >
          <p>
            Bài sẽ ẩn khỏi bảng tin. Ban quản trị có thể khôi phục trong 30
            ngày, sau đó bài bị xóa vĩnh viễn.
          </p>
        </ReasonAction>
      ) : null}
      {viewer.can_delete && (isDraft || viewer.can_edit) ? (
        <ConfirmAction
          action={deletePost.bind(null, post.slug, post.id, back)}
          label="Xóa bài"
          caption={word("Xóa")}
          icon={<FiTrash2 aria-hidden="true" />}
          title={isDraft ? "Xóa bản nháp?" : "Chuyển bài vào thùng rác?"}
          confirmLabel={isDraft ? "Xóa vĩnh viễn" : "Chuyển vào thùng rác"}
        >
          {isDraft ? (
            <p>Bản nháp sẽ bị xóa vĩnh viễn và không khôi phục được.</p>
          ) : (
            <p>
              Bài sẽ ẩn khỏi bảng tin. Ban quản trị có thể khôi phục trong 30
              ngày, sau đó bài bị xóa vĩnh viễn.
            </p>
          )}
        </ConfirmAction>
      ) : null}
    </div>
  );
}
