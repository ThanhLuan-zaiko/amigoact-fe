"use client";

import { FiUserX } from "react-icons/fi";
import { removeMember } from "@/app/_actions/organizations";
import type { MemberInfo, ViewerMembership } from "@/lib/organizations";
import { memberActionRights, type RoleList } from "@/lib/roles";
import MemberRolePicker from "../roles/MemberRolePicker";
import ActionButton from "./ActionButton";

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
        <ActionButton
          action={removeMember.bind(null, slug, member.user_id)}
          label="Xóa khỏi tổ chức"
          confirmLabel="Xóa khỏi tổ chức?"
        >
          <FiUserX aria-hidden="true" />
        </ActionButton>
      ) : null}
    </div>
  );
}
