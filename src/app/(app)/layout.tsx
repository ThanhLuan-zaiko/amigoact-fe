import { type ReactNode, Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getPlatformAccess } from "@/lib/platformAdmin";
import AppHeader from "../_components/AppHeader";
import MobileNav from "../_components/MobileNav";
import JoinedOrganizations from "../_components/organizations/JoinedOrganizations";
import RealtimeProvider from "../_components/realtime/RealtimeProvider";
import SideNav from "../_components/SideNav";
import TimeZoneCheck from "../_components/TimeZoneCheck";

// Reads the session, so the layout renders it behind a Suspense boundary.
async function SideNavigation() {
  const user = await getCurrentUser();
  const access = user ? await getPlatformAccess() : null;
  return (
    <SideNav platformPermissions={access?.permissions ?? []}>
      <Suspense fallback={null}>
        <JoinedOrganizations />
      </Suspense>
    </SideNav>
  );
}

// Shell for every page: header, side navigation and mobile navigation.
// The navigation reads the current path, so each one sits behind a Suspense boundary.
export default function AppLayout({ children }: { children: ReactNode }) {
  // One realtime socket serves every page; it opens only when something listens.
  return (
    <RealtimeProvider>
      <AppHeader />
      <div className="mx-auto flex w-full max-w-[1400px] flex-1 gap-6 p-4 pb-24 sm:p-6 md:pb-6 print:p-0">
        <aside className="sticky top-20 hidden w-56 shrink-0 self-start md:block print:hidden">
          <Suspense fallback={null}>
            <SideNavigation />
          </Suspense>
        </aside>
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>
      <Suspense fallback={null}>
        <TimeZoneCheck />
      </Suspense>
    </RealtimeProvider>
  );
}
