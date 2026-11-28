import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  FiCheck,
  FiEye,
  FiEyeOff,
  FiPause,
  FiPlay,
  FiShield,
  FiX,
} from "react-icons/fi";
import {
  hideOrganization,
  suspendOrganization,
  unhideOrganization,
  unsuspendOrganization,
  updateVerification,
} from "@/app/_actions/platformAdmin";
import { mutedText, panel, tagChip } from "@/app/_components/ui";
import { getPlatformOrganization } from "@/lib/platformAdmin";
import ModerationAction from "../../_components/ModerationAction";

function Row({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="grid gap-1 py-2 sm:grid-cols-[12rem_1fr]">
      <dt className={mutedText}>{label}</dt>
      <dd className="break-words text-slate-900 dark:text-slate-100">
        {value || "—"}
      </dd>
    </div>
  );
}

async function OrganizationDetail({
  params,
}: PageProps<"/platform/organizations/[id]">) {
  const { id } = await params;
  const org = await getPlatformOrganization(id);
  if (!org) {
    notFound();
  }
  const bindVerify = updateVerification.bind(null, org.id, "verified");
  const bindPending = updateVerification.bind(null, org.id, "pending");
  const bindReject = updateVerification.bind(null, org.id, "none");
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <section className={`${panel} p-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {org.name}
          </h2>
          <span className={tagChip}>
            {org.status === "suspended"
              ? "Đình chỉ"
              : org.deleted_at
                ? "Đã xóa"
                : "Hoạt động"}
          </span>
          <span className={tagChip}>
            {org.legal_status === "verified"
              ? "Đã xác minh"
              : org.legal_status === "pending"
                ? "Chờ xác minh"
                : "Chưa xác minh"}
          </span>
          {org.platform_hidden || !org.listed_publicly ? (
            <span className={tagChip}>Bị ẩn</span>
          ) : null}
        </div>
        <p className={`${mutedText} mt-1`}>
          /{org.slug} · {org.owner_name} · {org.owner_email}
        </p>
        <dl className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
          <Row label="Tên pháp lý" value={org.legal_name} />
          <Row label="Mã số thuế" value={org.tax_code} />
          <Row label="Số giấy phép" value={org.license_number} />
          <Row label="Người đại diện" value={org.legal_rep_name} />
          <Row label="Chức vụ" value={org.legal_rep_position} />
          <Row label="Email" value={org.email} />
          <Row label="Điện thoại" value={org.phone} />
          <Row
            label="Địa chỉ"
            value={[org.address, org.city].filter(Boolean).join(", ")}
          />
          <Row label="Thành viên" value={org.member_count} />
          <Row
            label="Hoạt động"
            value={`${org.activity_count} (${org.open_activity_count} đang mở)`}
          />
          <Row label="Giờ tình nguyện" value={org.volunteer_hours} />
        </dl>
        {org.description ? (
          <p className="mt-4 whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">
            {org.description}
          </p>
        ) : null}
      </section>
      <aside
        className={`${panel} flex h-fit flex-col gap-3 p-4 xl:sticky xl:top-24`}
      >
        <h2 className="font-bold text-slate-900 dark:text-slate-100">
          Hành động kiểm duyệt
        </h2>
        <ModerationAction
          label="Xác minh"
          icon={<FiCheck />}
          title="Xác minh pháp lý"
          confirmLabel="Xác minh"
          textLabel="Ghi chú"
          action={bindVerify}
        >
          Tổ chức sẽ mang dấu xác minh công khai.
        </ModerationAction>
        <ModerationAction
          label="Đặt chờ xác minh"
          icon={<FiShield />}
          title="Đặt trạng thái chờ xác minh"
          confirmLabel="Cập nhật"
          textLabel="Ghi chú"
          action={bindPending}
        >
          Dùng khi hồ sơ cần được kiểm tra thêm.
        </ModerationAction>
        <ModerationAction
          label="Từ chối / gỡ xác minh"
          icon={<FiX />}
          title="Từ chối hoặc gỡ xác minh"
          confirmLabel="Cập nhật"
          textLabel="Lý do"
          action={bindReject}
        >
          Chủ sở hữu sẽ nhận thông báo khi trạng thái bị gỡ hoặc bị từ chối.
        </ModerationAction>
        {org.status === "suspended" ? (
          <ModerationAction
            label="Khôi phục hoạt động"
            icon={<FiPlay />}
            title="Khôi phục tổ chức"
            confirmLabel="Khôi phục"
            textLabel="Ghi chú"
            action={unsuspendOrganization.bind(null, org.id)}
          >
            Tổ chức sẽ xuất hiện và hoạt động trở lại.
          </ModerationAction>
        ) : (
          <ModerationAction
            label="Đình chỉ"
            icon={<FiPause />}
            title="Đình chỉ tổ chức"
            confirmLabel="Đình chỉ"
            textLabel="Lý do"
            requireText
            action={suspendOrganization.bind(null, org.id)}
          >
            Tổ chức sẽ không còn truy cập được như một tổ chức đang hoạt động.
          </ModerationAction>
        )}
        {org.platform_hidden ? (
          <ModerationAction
            label="Hiện lại"
            icon={<FiEye />}
            title="Hiện lại trong danh mục"
            confirmLabel="Hiện lại"
            textLabel="Ghi chú"
            action={unhideOrganization.bind(null, org.id)}
          >
            Quyền hiển thị cuối cùng vẫn phụ thuộc lựa chọn của chủ sở hữu.
          </ModerationAction>
        ) : (
          <ModerationAction
            label="Ẩn khỏi danh mục"
            icon={<FiEyeOff />}
            title="Ẩn khỏi danh mục công khai"
            confirmLabel="Ẩn"
            textLabel="Lý do"
            requireText
            action={hideOrganization.bind(null, org.id)}
          >
            Trang trực tiếp vẫn còn, nhưng tổ chức không xuất hiện trong danh
            mục.
          </ModerationAction>
        )}
        <Link
          href={`/platform/audit-logs?org_id=${org.id}`}
          className={mutedText}
        >
          Xem nhật ký của tổ chức này
        </Link>
      </aside>
    </div>
  );
}

export default function PlatformOrganizationPage(
  props: PageProps<"/platform/organizations/[id]">,
) {
  return (
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <OrganizationDetail {...props} />
    </Suspense>
  );
}
