import { Suspense } from "react";
import { FiCheckCircle, FiShield, FiUsers } from "react-icons/fi";
import DonutChart from "@/app/_components/charts/DonutChart";
import StackedBarChart from "@/app/_components/charts/StackedBarChart";
import EmptyState from "@/app/_components/EmptyState";
import { mutedText, panel, tagChip } from "@/app/_components/ui";
import {
  getPlatformAccess,
  listPlatformAdmins,
  type PlatformAdmin,
} from "@/lib/platformAdmin";
import { GrantAdminForm, RevokeAdminButton } from "../_components/AdminForms";
import StatTile from "../_components/StatTile";

function AdminSummary({ admins }: { admins: PlatformAdmin[] }) {
  const adminCount = admins.filter((admin) =>
    admin.roles.includes("platform_admin"),
  ).length;
  const moderatorCount = admins.filter((admin) =>
    admin.roles.includes("platform_moderator"),
  ).length;
  const bootstrapCount = admins.filter((admin) => admin.bootstrap).length;
  const assignedCount = admins.length - bootstrapCount;
  return (
    <section className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile
          label="Tổng quản trị"
          value={admins.length}
          icon={FiUsers}
          tone="violet"
        />
        <StatTile
          label="Quản trị viên"
          value={adminCount}
          icon={FiShield}
          tone="indigo"
        />
        <StatTile
          label="Kiểm duyệt viên"
          value={moderatorCount}
          icon={FiCheckCircle}
          tone="teal"
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Vai trò quản trị
          </h2>
          <DonutChart
            items={[
              {
                key: "admins",
                label: "Quản trị viên",
                value: adminCount,
                tone: "indigo",
              },
              {
                key: "moderators",
                label: "Kiểm duyệt viên",
                value: moderatorCount,
                tone: "teal",
              },
            ]}
            totalLabel="Vai trò"
            description="Phân bổ vai trò quản trị nền tảng"
          />
        </div>
        <div
          className={`${panel} flex flex-col justify-between gap-4 p-4 sm:p-6`}
        >
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Nguồn cấp quyền
          </h2>
          <StackedBarChart
            groups={[
              {
                key: "source",
                title: "Phân loại tài khoản",
                items: [
                  {
                    key: "assigned",
                    label: "Cấp trực tiếp",
                    value: assignedCount,
                    tone: "sky",
                  },
                  {
                    key: "bootstrap",
                    label: "Từ biến môi trường",
                    value: bootstrapCount,
                    tone: "violet",
                  },
                ],
              },
            ]}
            description="Phân bổ quản trị viên theo nguồn cấp quyền"
          />
        </div>
      </div>
    </section>
  );
}

function AdminList({ admins }: { admins: PlatformAdmin[] }) {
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
  const admins = await listPlatformAdmins();
  return (
    <div className="flex flex-col gap-6">
      <AdminSummary admins={admins} />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <AdminList admins={admins} />
        <aside className={`${panel} h-fit p-4 xl:sticky xl:top-24`}>
          <h2 className="mb-4 font-bold text-slate-900 dark:text-slate-100">
            Cấp quyền quản trị
          </h2>
          <GrantAdminForm />
        </aside>
      </div>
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
