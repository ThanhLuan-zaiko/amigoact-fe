"use client";

import { FiUserX } from "react-icons/fi";
import { removeMember } from "@/app/_actions/organizations";
import { MEMBER_REMOVE_REASONS } from "@/lib/moderationReasons";
import type { MemberInfo, ViewerMembership } from "@/lib/organizations";
import { memberActionRights, type RoleList } from "@/lib/roles";
import ReasonAction from "../ReasonAction";
import MemberRolePicker from "../roles/MemberRolePicker";

// What the viewer may do to one member: assign roles and remove them from the
// organization, gated by memberActionRights. Shared by the members page and
// the messenger member panel.
export default function MemberActions({
  slug,
  viewer,
  member,
  currentUserId,
  roles,
}: {
  slug: string;
  viewer: ViewerMembership;
  member: MemberInfo;
  currentUserId: string;
  roles: RoleList | null;
}) {
  const { canAssign, canRemove, assignable } = memberActionRights({
    viewer,
    member,
    currentUserId,
    roles,
  });

  return (
    <div className="flex flex-wrap items-start gap-2">
      {canAssign ? (
        <MemberRolePicker
          slug={slug}
          userId={member.user_id}
          roles={assignable}
          held={member.roles}
        />
      ) : null}
      {canRemove ? (
        <ReasonAction
          action={removeMember.bind(null, slug, member.user_id)}
          label="Xóa khỏi tổ chức"
          caption="Xóa"
          icon={<FiUserX aria-hidden="true" />}
          title={`Xóa ${member.full_name} khỏi tổ chức?`}
          confirmLabel="Xóa khỏi tổ chức"
          presets={MEMBER_REMOVE_REASONS}
          readerHint="Người bị xóa sẽ thấy lý do này."
        >
          <p>Người này mất quyền thành viên và mọi vai trò ngay lập tức.</p>
        </ReasonAction>
      ) : null}
    </div>
  );
}
