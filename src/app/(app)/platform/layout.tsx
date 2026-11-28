import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { segmentIdle, segmentItem, segmentList } from "@/app/_components/ui";
import { getPlatformAccess } from "@/lib/platformAdmin";

const sections = [
  ["/platform", "Tổng quan"],
  ["/platform/organizations", "Tổ chức"],
  ["/platform/admins", "Quản trị viên"],
  ["/platform/audit-logs", "Nhật ký"],
] as const;

async function AdminGate({ children }: { children: ReactNode }) {
  const access = await getPlatformAccess();
  if (!access) {
    redirect("/");
  }
  return <>{children}</>;
}

function Nav() {
  return (
    <nav className={segmentList} aria-label="Quản trị nền tảng">
      {sections.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          className={`${segmentItem} ${segmentIdle}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export default function PlatformLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Quản trị nền tảng
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Kiểm soát tổ chức, xác minh pháp lý và theo dõi thao tác quản trị.
        </p>
      </div>
      <Nav />
      <Suspense>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </main>
  );
}
