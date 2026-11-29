import { Suspense } from "react";
import EmptyState from "@/app/_components/EmptyState";
import { mutedText, panel, tagChip } from "@/app/_components/ui";
import { getPlatformAccess, listPlatformAdmins } from "@/lib/platformAdmin";
import { GrantAdminForm, RevokeAdminButton } from "../_components/AdminForms";

async function AdminList() {
  const admins = await listPlatformAdmins();
  return (
    <section
      className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
    >
      {admins.length === 0 ? (
        <EmptyState
          title="Chưa có quản trị viên"
          description="Hãy cấp quyền cho một tài khoản."
        />
      ) : (
        admins.map((admin) => (
          <div
            key={admin.user_id}
            className="flex flex-wrap items-center gap-3 p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {admin.full_name}
                </span>
                {admin.roles.map((role) => (
                  <span key={role} className={tagChip}>
                    {role === "platform_admin"
                      ? "Quản trị viên"
                      : "Kiểm duyệt viên"}
                  </span>
                ))}
                {admin.bootstrap ? (
                  <span className={tagChip}>Từ biến môi trường</span>
                ) : null}
              </div>
              <p className={mutedText}>{admin.email}</p>
            </div>
            {!admin.bootstrap ? (
              <RevokeAdminButton userId={admin.user_id} />
            ) : null}
          </div>
        ))
      )}
    </section>
  );
}

async function AdminsArea() {
  const access = await getPlatformAccess();
  if (!access?.permissions.includes("platform.admins.read")) {
    return (
      <EmptyState
        title="Không có quyền quản trị"
        description="Tài khoản của bạn không thể xem hoặc quản lý quản trị viên nền tảng."
      />
    );
  }
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <AdminList />
      </Suspense>
      <aside className={`${panel} h-fit p-4 xl:sticky xl:top-24`}>
        <h2 className="mb-4 font-bold text-slate-900 dark:text-slate-100">
          Cấp quyền quản trị
        </h2>
        <GrantAdminForm />
      </aside>
    </div>
  );
}

export default function PlatformAdminsPage() {
  return (
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <AdminsArea />
    </Suspense>
  );
}
