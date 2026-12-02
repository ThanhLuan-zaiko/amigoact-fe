import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { FiShield } from "react-icons/fi";
import PageHeader from "@/app/_components/PageHeader";
import PlatformSectionNav from "@/app/_components/PlatformSectionNav";
import LiveRefresh from "@/app/_components/realtime/LiveRefresh";
import { getPlatformAccess } from "@/lib/platformAdmin";
import { PLATFORM_TOPIC } from "@/lib/realtime";
import PlatformSearch from "./_components/PlatformSearch";
import { PageSkeleton } from "./_components/Skeleton";

async function PlatformContent({ children }: { children: ReactNode }) {
  const access = await getPlatformAccess();
  if (!access) {
    redirect("/");
  }
  return (
    <div className="flex flex-col gap-6">
      {/* Another administrator's change reloads every open platform page. */}
      <LiveRefresh topic={PLATFORM_TOPIC} types={["platform.changed"]} />
      <PageHeader
        title="Quản trị nền tảng"
        description="Kiểm soát tổ chức, tài khoản, báo cáo vi phạm và theo dõi thao tác quản trị."
        icon={FiShield}
        tone="violet"
        actions={<PlatformSearch permissions={access.permissions} />}
      />
      <div className="md:hidden">
        <Suspense fallback={null}>
          <PlatformSectionNav permissions={access.permissions} />
        </Suspense>
      </div>
      {children}
    </div>
  );
}

export default function PlatformLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlatformContent>{children}</PlatformContent>
    </Suspense>
  );
}
