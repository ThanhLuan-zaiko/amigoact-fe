import { Suspense } from "react";
import { ACTIVITY_EVENTS } from "@/lib/liveEvents";
import { activityTopic } from "@/lib/realtime";
import LiveRefresh from "../../../../../_components/realtime/LiveRefresh";

async function ActivityLive({
  params,
}: {
  params: LayoutProps<"/org/[slug]/activities/[id]">["params"];
}) {
  const { id } = await params;
  return <LiveRefresh topic={activityTopic(id)} types={ACTIVITY_EVENTS} />;
}

// The activity page and its management pages (registrations, attendance, appeals,
// hours) reload when seats, shifts, status, attendance, or certificates change.
// The id comes from the address, so listening starts before the page loads.
// Route params are read behind Suspense, as Cache Components require.
export default function ActivityLayout({
  params,
  children,
}: LayoutProps<"/org/[slug]/activities/[id]">) {
  return (
    <>
      <Suspense fallback={null}>
        <ActivityLive params={params} />
      </Suspense>
      {children}
    </>
  );
}
