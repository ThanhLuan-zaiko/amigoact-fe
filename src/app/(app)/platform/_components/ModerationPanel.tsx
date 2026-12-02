import Link from "next/link";
import {
  FiCheck,
  FiEye,
  FiEyeOff,
  FiFileText,
  FiPause,
  FiPlay,
  FiX,
} from "react-icons/fi";
import {
  hideOrganization,
  suspendOrganization,
  unhideOrganization,
  unsuspendOrganization,
  updateVerification,
} from "@/app/_actions/platformAdmin";
import { mutedText, neutralButton, panel } from "@/app/_components/ui";
import type { PlatformOrganization } from "@/lib/platformAdmin";
import {
  HIDE_REASONS,
  REJECT_REASONS,
  SUSPEND_REASONS,
} from "@/lib/platformInsights";
import { moderationOptions } from "@/lib/platformView";
import ModerationAction from "./ModerationAction";

// The moderation actions that make sense for this organization and this viewer.
export default function ModerationPanel({
  org,
  permissions,
}: {
  org: PlatformOrganization;
  permissions: string[];
}) {
  const options = moderationOptions(org, permissions);
  const none = !Object.entries(options).some(
    ([key, value]) => key !== "verifyBlocked" && value,
  );
  return (
    <aside className={`${panel} flex h-fit flex-col gap-3 p-4`}>
      <h2 className="font-bold text-slate-900 dark:text-slate-100">
        Hành động kiểm duyệt
      </h2>
      {org.deleted_at ? (
        <p className={mutedText}>Tổ chức đã bị xóa nên không thể kiểm duyệt.</p>
      ) : none ? (
        <p className={mutedText}>
          Tài khoản của bạn không có quyền kiểm duyệt tổ chức này.
        </p>
      ) : null}
      {options.verify && options.verifyBlocked ? (
        <div className="flex flex-col gap-1">
          <button type="button" disabled className={neutralButton}>
            <FiCheck aria-hidden="true" /> Xác minh
          </button>
          <p className={mutedText}>{options.verifyBlocked}</p>
        </div>
      ) : null}
      {options.verify && !options.verifyBlocked ? (
        <ModerationAction
          label={org.legal_status === "pending" ? "Duyệt xác minh" : "Xác minh"}
          icon={<FiCheck />}
          title="Xác minh pháp lý"
          confirmLabel="Xác minh"
          textLabel="Ghi chú"
          action={updateVerification.bind(null, org.id, "verified")}
        >
          Tổ chức sẽ mang dấu xác minh công khai. Hãy đối chiếu tên pháp lý và
          mã số thuế hoặc số giấy phép trước khi xác nhận.
        </ModerationAction>
      ) : null}
      {options.reject ? (
        <ModerationAction
          label="Từ chối yêu cầu"
          icon={<FiX />}
          title="Từ chối yêu cầu xác minh"
          confirmLabel="Từ chối"
          textLabel="Lý do"
          presets={REJECT_REASONS}
          action={updateVerification.bind(null, org.id, "none")}
        >
          Chủ sở hữu nhận thông báo kèm lý do và có thể gửi lại sau khi sửa hồ
          sơ.
        </ModerationAction>
      ) : null}
      {options.revoke ? (
        <ModerationAction
          label="Gỡ xác minh"
          icon={<FiX />}
          title="Gỡ dấu xác minh"
          confirmLabel="Gỡ xác minh"
          textLabel="Lý do"
          danger
          presets={REJECT_REASONS}
          action={updateVerification.bind(null, org.id, "none")}
        >
          Dấu xác minh công khai sẽ bị gỡ và chủ sở hữu nhận thông báo.
        </ModerationAction>
      ) : null}
      {options.unsuspend ? (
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
      ) : null}
      {options.suspend ? (
        <ModerationAction
          label="Đình chỉ"
          icon={<FiPause />}
          title="Đình chỉ tổ chức"
          confirmLabel="Đình chỉ"
          textLabel="Lý do"
          requireText
          danger
          typeToConfirm={org.slug}
          presets={SUSPEND_REASONS}
          action={suspendOrganization.bind(null, org.id)}
        >
          Tổ chức sẽ không còn truy cập được như một tổ chức đang hoạt động.
        </ModerationAction>
      ) : null}
      {options.unhide ? (
        <ModerationAction
          label="Hiện lại"
          icon={<FiEye />}
          title="Hiện lại trong danh mục"
          confirmLabel="Hiện lại"
          textLabel="Ghi chú"
          action={unhideOrganization.bind(null, org.id)}
        >
          {org.listed_publicly
            ? "Tổ chức sẽ xuất hiện lại trong danh mục công khai."
            : "Nền tảng thôi ẩn, nhưng chủ tổ chức đang tự tắt hiển thị công khai nên tổ chức vẫn chưa xuất hiện."}
        </ModerationAction>
      ) : null}
      {options.hide ? (
        <ModerationAction
          label="Ẩn khỏi danh mục"
          icon={<FiEyeOff />}
          title="Ẩn khỏi danh mục công khai"
          confirmLabel="Ẩn"
          textLabel="Lý do"
          requireText
          presets={HIDE_REASONS}
          action={hideOrganization.bind(null, org.id)}
        >
          Trang trực tiếp vẫn còn, nhưng tổ chức không xuất hiện trong danh mục.
        </ModerationAction>
      ) : null}
      {permissions.includes("platform.audit.read") ? (
        <Link
          href={`/platform/audit-logs?org_id=${org.id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:underline dark:text-violet-400"
        >
          <FiFileText aria-hidden="true" /> Xem nhật ký của tổ chức này
        </Link>
      ) : null}
    </aside>
  );
}
