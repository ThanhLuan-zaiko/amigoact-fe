import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { FiEdit3, FiFileText, FiTrash2 } from "react-icons/fi";
import Caption from "@/app/_components/Caption";
import { getOrganization } from "@/lib/organizationApi";
import { getOrgPosts } from "@/lib/postApi";
import { feedFilter, postPath } from "@/lib/posts";
import { hasPermission } from "@/lib/roles";
import { listQuery, readTag, tagLabel } from "@/lib/tagLinks";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import EmptyState from "../../../../_components/EmptyState";
import PostCard from "../../../../_components/PostCard";
import FeedFilters, {
  MoreLink,
} from "../../../../_components/posts/FeedFilters";
import TagFilterBar from "../../../../_components/posts/TagFilterBar";
import {
  captionButton,
  mutedText,
  primaryButton,
} from "../../../../_components/ui";

export const metadata: Metadata = { title: "Bảng tin tổ chức | AmigoACT" };

function firstValue(value: string | string[] | undefined): string | null {
  return typeof value === "string" && value ? value : null;
}

async function OrganizationFeed({
  params,
  searchParams,
}: PageProps<"/org/[slug]/posts">) {
  const { slug } = await params;
  const query = await searchParams;
  // Posts show whether their activity still takes sign-ups, which depends on
  // the current time, so this list renders per request (see canSignUp).
  await connection();
  const filter = feedFilter(query.filter);
  const before = firstValue(query.before);
  const tag = readTag(query.tag);
  const timeZone = await viewerTimeZone();
  const [organization, page] = await Promise.all([
    getOrganization(slug),
    getOrgPosts(slug, filter, before, 20, tag),
  ]);
  if (!organization) {
    return null;
  }
  const base = postPath(slug);
  const isMember = organization.viewer.status === "active";
  const canModerate = hasPermission(organization.viewer, "posts.moderate");
  const kind = filter === "all" ? null : filter;
  const more = page?.nextBefore
    ? `${base}${listQuery({ filter: kind, tag, before: page.nextBefore })}`
    : null;

  return (
    <div className="flex flex-col gap-4">
      {/* Two rows on a phone, where the filter needs the width; one from sm. */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="sm:min-w-0 sm:flex-1">
          <FeedFilters path={base} current={filter} tag={tag} />
        </div>
        {isMember || canModerate ? (
          <div className="flex items-center gap-2">
            {isMember ? (
              <Link
                href={`${base}/drafts`}
                aria-label="Bản nháp của tôi"
                title="Bản nháp của tôi"
                className={captionButton}
              >
                <FiFileText aria-hidden="true" />
                <Caption>Nháp</Caption>
              </Link>
            ) : null}
            {canModerate ? (
              <Link
                href={`${base}/trash`}
                aria-label="Thùng rác bài viết"
                title="Thùng rác bài viết"
                className={captionButton}
              >
                <FiTrash2 aria-hidden="true" />
                <Caption>Thùng rác</Caption>
              </Link>
            ) : null}
            {isMember ? (
              <Link
                href={`${base}/new`}
                className={`${primaryButton} ml-auto sm:ml-0`}
              >
                <FiEdit3 aria-hidden="true" />
                Viết bài
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
      {tag ? (
        <TagFilterBar
          label={tagLabel(tag, page?.posts ?? [])}
          clearHref={`${base}${listQuery({ filter: kind })}`}
        />
      ) : null}
      {page === null ? (
        <p className={mutedText}>Không tải được bài viết. Vui lòng thử lại.</p>
      ) : page.posts.length === 0 ? (
        <EmptyState
          title={tag ? "Chưa có bài với thẻ này" : "Chưa có bài viết"}
          description={
            tag
              ? "Bỏ lọc thẻ để xem mọi bài của tổ chức."
              : isMember
                ? "Hãy viết bài đầu tiên cho tổ chức."
                : "Bài viết công khai của tổ chức sẽ hiện ở đây."
          }
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-2">
          {page.posts.map((post) => (
            <PostCard key={post.id} post={post} timeZone={timeZone} />
          ))}
        </div>
      )}
      <MoreLink href={more} />
    </div>
  );
}

export default function OrganizationPostsPage(
  props: PageProps<"/org/[slug]/posts">,
) {
  return (
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <OrganizationFeed {...props} />
    </Suspense>
  );
}
