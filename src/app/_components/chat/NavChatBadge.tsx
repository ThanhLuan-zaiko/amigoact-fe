import { getCurrentUser } from "@/lib/auth";
import ChatBadgeSource from "./ChatBadgeSource";

// Reads the session, so the layout renders it behind a Suspense boundary.
// Guests get a dormant source: no fetch and no socket.
export default async function NavChatBadge() {
  const user = await getCurrentUser();
  return <ChatBadgeSource viewerId={user?.id ?? null} />;
}
