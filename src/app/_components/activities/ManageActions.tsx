import Link from "next/link";
import { BsQrCode } from "react-icons/bs";
import {
  FiCheckSquare,
  FiClock,
  FiEdit2,
  FiFlag,
  FiSend,
  FiSlash,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import {
  cancelActivity,
  completeActivity,
  deleteActivity,
  publishActivity,
} from "@/app/_actions/activities";
import Caption from "@/app/_components/Caption";
import type { ActivityDetail } from "@/lib/activities";
import { activityHref } from "@/lib/activityRoutes";
import ActionButton from "../organizations/ActionButton";
import { captionButton, primaryButton } from "../ui";

type ManageActionsProps = {
  activity: ActivityDetail;
};

export default function ManageActions({ activity }: ManageActionsProps) {
  const { id, status } = activity;
  const editable = status === "draft" || status === "published";

  return (
    <div className="flex flex-wrap items-start gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
      {status === "draft" ? (
        <ActionButton
          action={publishActivity.bind(null, id)}
          label="Đăng hoạt động"
          className={primaryButton}
        >
          <FiSend aria-hidden="true" />
          Đăng
        </ActionButton>
      ) : null}
      {editable ? (
        <Link
          href={activityHref(activity.organization_slug, id, "/edit")}
          aria-label="Sửa"
          title="Sửa"
          className={captionButton}
        >
          <FiEdit2 aria-hidden="true" />
          <Caption>Sửa</Caption>
        </Link>
      ) : null}
      {status !== "draft" ? (
        <Link
          href={activityHref(activity.organization_slug, id, "/registrations")}
          aria-label="Người đăng ký"
          title="Người đăng ký"
          className={captionButton}
        >
          <FiUsers aria-hidden="true" />
          <Caption>Đăng ký</Caption>
        </Link>
      ) : null}
      {status === "published" || status === "completed" ? (
        <>
          <Link
            href={activityHref(activity.organization_slug, id, "/attendance")}
            aria-label="Điểm danh"
            title="Điểm danh"
            className={captionButton}
          >
            <BsQrCode aria-hidden="true" />
            <Caption>Điểm danh</Caption>
          </Link>
          <Link
            href={activityHref(activity.organization_slug, id, "/appeals")}
            aria-label="Khiếu nại"
            title="Khiếu nại"
            className={captionButton}
          >
            <FiFlag aria-hidden="true" />
            <Caption>Khiếu nại</Caption>
          </Link>
        </>
      ) : null}
      {status === "completed" ? (
        <Link
          href={activityHref(activity.organization_slug, id, "/hours")}
          aria-label="Giờ tình nguyện"
          title="Giờ tình nguyện"
          className={captionButton}
        >
          <FiClock aria-hidden="true" />
          <Caption>Giờ</Caption>
        </Link>
      ) : null}
      {status === "published" ? (
        <>
          <ActionButton
            action={completeActivity.bind(null, id)}
            label="Kết thúc hoạt động"
            className={captionButton}
            confirmLabel="Kết thúc và ghi giờ?"
          >
            <FiCheckSquare aria-hidden="true" />
            <Caption>Kết thúc</Caption>
          </ActionButton>
          <ActionButton
            action={cancelActivity.bind(null, id)}
            label="Hủy hoạt động"
            className={captionButton}
            confirmLabel="Hủy hoạt động và mọi đăng ký?"
          >
            <FiSlash aria-hidden="true" />
            <Caption>Hủy</Caption>
          </ActionButton>
        </>
      ) : null}
      {status === "draft" ? (
        <ActionButton
          action={deleteActivity.bind(null, id, activity.organization_slug)}
          label="Xóa bản nháp"
          className={captionButton}
          confirmLabel="Xóa bản nháp?"
        >
          <FiTrash2 aria-hidden="true" />
          <Caption>Xóa</Caption>
        </ActionButton>
      ) : null}
    </div>
  );
}
