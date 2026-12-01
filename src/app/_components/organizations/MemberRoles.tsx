"use client";

import { type MemberInfo, ROLE_LABELS } from "@/lib/organizations";
import RoleDot from "../roles/RoleDot";
import { tagChip } from "../ui";

// The role chips of one member: the owner or plain member chip, or every role
// with its dot. Shared by the members page and the messenger member panel.
export default function MemberRoles({ member }: { member: MemberInfo }) {
  if (member.role === "owner" || member.roles.length === 0) {
    return <span className={tagChip}>{ROLE_LABELS[member.role]}</span>;
  }
  return (
    <ul className="flex flex-wrap gap-2">
      {member.roles.map((role) => (
        <li key={role.id} className={`${tagChip} gap-1.5`}>
          <RoleDot color={role.color} />
          {role.name}
        </li>
      ))}
    </ul>
  );
}
