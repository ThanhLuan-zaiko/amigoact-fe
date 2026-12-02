import { type ReactNode, Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getPlatformAccess, getPlatformStats } from "@/lib/platformAdmin";
import AppHeader from "../_components/AppHeader";
import AccountLockNotice from "../_components/account/AccountLockNotice";
import NavChatBadge from "../_components/chat/NavChatBadge";
import MobileNav from "../_components/MobileNav";
import OrgModerationNotice from "../_components/organizations/OrgModerationNotice";
import PlatformRevokedNotice from "../_components/PlatformRevokedNotice";
import RealtimeProvider from "../_components/realtime/RealtimeProvider";
import SideNav from "../_components/SideNav";
import TimeZoneCheck from "../_components/TimeZoneCheck";

// Reads the session, so the layout renders it behind a Suspense boundary.
async function SideNavigation() {
  const user = await getCurrentUser();
  const access = user ? await getPlatformAccess() : null;
  // Only platform staff pay for the queue counts beside their navigation.
  const stats = access ? await getPlatformStats() : null;
  return (
    <SideNav
      platformPermissions={access?.permissions ?? []}
      platformRoles={access?.roles ?? []}
      platformCounts={
        stats
          ? { pending: stats.verification_pending, reports: stats.reports_open }
          : undefined
      }
    />
  );
}

// Only signed-in viewers listen for decisions taken about them (a locked account, a change
// to their organization or role, a revoked platform role), so guests never fetch a ticket.
async function PlatformNotices() {
  const user = await getCurrentUser();
  return user ? (
    <>
      <AccountLockNotice />
      <OrgModerationNotice />
      <PlatformRevokedNotice />
    </>
  ) : null;
}

// Shell for every page: header, side navigation and mobile navigation.
// The navigation reads the current path, so each one sits behind a Suspense boundary.
export default function AppLayout({ children }: { children: ReactNode }) {
  // One realtime socket serves every page; it opens only when something listens.
  return (
    <RealtimeProvider>
      <AppHeader />
      {/* sm must not use the padding shorthand: it would reset pb-24 and the
          fixed mobile navigation (visible below md) would cover the content. */}
      <div className="mx-auto flex w-full max-w-[1400px] flex-1 gap-6 p-4 pb-24 sm:px-6 sm:pt-6 md:pb-6 print:p-0">
        {/* Capped at the viewport height with its own scroll, so the rail
            stays put even on pages shorter than the rail itself: a sticky
            element only travels while the page body is taller than it is. */}
        <aside className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] w-56 shrink-0 self-start overflow-y-auto md:block print:hidden">
          <Suspense fallback={null}>
            <SideNavigation />
          </Suspense>
        </aside>
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
      <Suspense fallback={null}>
        <NavChatBadge />
      </Suspense>
      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>
      <Suspense fallback={null}>
        <TimeZoneCheck />
      </Suspense>
      <Suspense fallback={null}>
        <PlatformNotices />
      </Suspense>
    </RealtimeProvider>
  );
}
