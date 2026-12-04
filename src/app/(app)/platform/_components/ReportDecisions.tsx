import type { ReactNode } from "react";
import {
  FiCheck,
  FiEyeOff,
  FiLock,
  FiSlash,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { dismissReport, resolveReport } from "@/app/_actions/platformExtra";
import type { PlatformReport } from "@/lib/platformData";
import { type ReportAction, reportActionsFor } from "@/lib/reportActions";
import ModerationAction from "./ModerationAction";

const ACTION_ICONS: Record<ReportAction, ReactNode> = {
  hide_organization: <FiEyeOff />,
  suspend_organization: <FiSlash />,
  hide_post: <FiEyeOff />,
  delete_comment: <FiTrash2 />,
  suspend_user: <FiLock />,
};

// What a moderator can decide on an open report: act on the content and close the
// report in one step, close it for a decision taken elsewhere, or dismiss it.
export default function ReportDecisions({
  report,
  permissions,
}: {
  report: PlatformReport;
  permissions: readonly string[];
}) {
  const actions = reportActionsFor(report, permissions);
  return (
    <div className="flex flex-wrap gap-2 lg:w-48 lg:flex-col">
      {actions.map((spec) => (
        <ModerationAction
          key={spec.action}
          label={spec.label}
          icon={ACTION_ICONS[spec.action]}
          title={spec.title}
          confirmLabel={spec.confirmLabel}
          textLabel="Lý do"
          requireText
          danger={spec.danger}
          presets={spec.presets}
          action={resolveReport.bind(null, report.id, spec.action)}
        >
          {spec.explain}
        </ModerationAction>
      ))}
      <ModerationAction
        label="Đã xử lý"
        icon={<FiCheck />}
        title="Đánh dấu đã xử lý"
        confirmLabel="Xác nhận"
        textLabel="Ghi chú"
        action={resolveReport.bind(null, report.id, "none")}
      >
        Dùng khi đã xử lý ở trang khác hoặc đã liên hệ chủ nội dung. Mọi báo cáo
        đang mở về cùng nội dung sẽ đóng theo, và người báo cáo được báo kết
        quả.
      </ModerationAction>
      <ModerationAction
        label="Bỏ qua"
        icon={<FiX />}
        title="Bỏ qua báo cáo"
        confirmLabel="Bỏ qua"
        textLabel="Ghi chú"
        action={dismissReport.bind(null, report.id)}
      >
        Dùng khi nội dung không vi phạm. Mọi báo cáo đang mở về cùng nội dung sẽ
        đóng theo, và người báo cáo được báo là chưa thấy vi phạm.
      </ModerationAction>
    </div>
  );
}
