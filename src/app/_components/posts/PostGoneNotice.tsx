"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { FiEyeOff, FiTrash2 } from "react-icons/fi";
import {
  mustLeavePost,
  type PostGoneNotice as Notice,
  postGoneNotice,
  postListPath,
} from "@/lib/postModeration";
import CountdownNotice from "../CountdownNotice";
import { useTopics } from "../realtime/hooks";

type Shown = Notice & { at: number };

// Sits on a post page: when a moderator hides or deletes the post, the reason stays on screen
// for a few seconds, then the viewer goes back to the organization's posts. Managers stay on
// a hidden post, which they still see. The moderator who did it is never told.
export default function PostGoneNotice({
  postId,
  seesHidden,
}: {
  postId: string;
  // The viewer may hide posts here, so a hidden post stays readable to them.
  seesHidden: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [shown, setShown] = useState<Shown | null>(null);

  useTopics([`post:${postId}`], ({ data }) => {
    const next = postGoneNotice(data);
    if (next && next.postId === postId && mustLeavePost(next, seesHidden)) {
      setShown({ ...next, at: Date.now() });
    }
  });

  const deleted = shown?.kind === "deleted";
  return (
    <CountdownNotice
      shownAt={shown?.at ?? null}
      icon={deleted ? FiTrash2 : FiEyeOff}
      tone="amber"
      title={deleted ? "Bài viết đã bị xóa" : "Bài viết đã bị ẩn"}
      reason={shown?.reason ?? null}
      countdownLead="Bạn sẽ được đưa về danh sách bài viết sau"
      onFinish={() => {
        const slug = shown?.slug;
        setShown(null);
        if (slug) {
          router.replace(postListPath(pathname, slug));
        }
      }}
    />
  );
}
