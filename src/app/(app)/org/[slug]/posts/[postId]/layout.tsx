import { Suspense } from "react";
import { POST_EVENTS } from "@/lib/liveEvents";
import { postTopic } from "@/lib/realtime";
import LiveRefresh from "../../../../../_components/realtime/LiveRefresh";

async function PostLive({
  params,
}: {
  params: LayoutProps<"/org/[slug]/posts/[postId]">["params"];
}) {
  const { postId } = await params;
  return <LiveRefresh topic={postTopic(postId)} types={POST_EVENTS} />;
}

// The post page and its edit page reload when the post or its comments change.
// Route params are read behind Suspense, as Cache Components require.
export default function PostLayout({
  params,
  children,
}: LayoutProps<"/org/[slug]/posts/[postId]">) {
  return (
    <>
      <Suspense fallback={null}>
        <PostLive params={params} />
      </Suspense>
      {children}
    </>
  );
}
