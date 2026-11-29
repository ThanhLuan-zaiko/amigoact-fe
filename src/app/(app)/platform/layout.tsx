import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { FiShield } from "react-icons/fi";
import PageHeader from "@/app/_components/PageHeader";
import PlatformSectionNav from "@/app/_components/PlatformSectionNav";
import { mutedText } from "@/app/_components/ui";
import { getPlatformAccess } from "@/lib/platformAdmin";

async function PlatformContent({ children }: { children: ReactNode }) {
  const access = await getPlatformAccess();
  if (!access) {
    redirect("/");
  }
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Quản trị nền tảng"
        description="Kiểm soát tổ chức, xác minh pháp lý và theo dõi thao tác quản trị."
        icon={FiShield}
        tone="violet"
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
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <PlatformContent>{children}</PlatformContent>
    </Suspense>
  );
}
