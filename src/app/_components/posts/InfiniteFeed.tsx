"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { loadFeedPage } from "@/app/_actions/posts";
import { mergeFeedPosts } from "@/lib/feedMerge";
import { listQuery } from "@/lib/tagLinks";
import FeedList from "../FeedList";
import type { Post } from "../types";
import { mutedText } from "../ui";

type InfiniteFeedProps = {
  initialPosts: Post[];
  initialNext: string | null;
  scope: "all" | "mine";
  tag: string | null;
  filtered: boolean;
  timeZone: string;
};

// The older pages of the home feed. With JavaScript the list grows on its own
// when the end scrolls close to view; the link keeps the same cursor address
// as before, so without JavaScript it still opens the next page the old way.
export default function InfiniteFeed({
  initialPosts,
  initialNext,
  scope,
  tag,
  filtered,
  timeZone,
}: InfiniteFeedProps) {
  const [extra, setExtra] = useState<Post[]>([]);
  const [next, setNext] = useState(initialNext);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const busyRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // A server refresh can overlap posts an older page already carries, so the
  // merged list keeps only the first copy of each post.
  const posts = useMemo(
    () => mergeFeedPosts(initialPosts, extra),
    [initialPosts, extra],
  );

  async function loadMore() {
    if (!next || busyRef.current) {
      return;
    }
    busyRef.current = true;
    setLoading(true);
    try {
      const page = await loadFeedPage(scope, next, tag);
      if (page) {
        setExtra((current) => [...current, ...page.posts]);
        setNext(page.nextBefore);
        setFailed(false);
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !next) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadMore();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  });

  const moreHref = next
    ? `/${listQuery({ scope: scope === "mine" ? "mine" : null, tag, before: next })}`
    : null;

  return (
    <>
      <FeedList posts={posts} filtered={filtered} timeZone={timeZone} />
      {moreHref ? (
        <div ref={sentinelRef} className="flex flex-col items-center gap-2">
          {loading ? <p className={mutedText}>Đang tải…</p> : null}
          {failed ? (
            <p className="text-red-700 text-sm dark:text-red-400">
              Không tải được thêm bài viết.
            </p>
          ) : null}
          <a
            href={moreHref}
            onClick={(event) => {
              event.preventDefault();
              void loadMore();
            }}
            className="font-semibold text-sm text-teal-700 hover:underline dark:text-teal-400"
          >
            Xem bài cũ hơn
          </a>
        </div>
      ) : null}
    </>
  );
}
