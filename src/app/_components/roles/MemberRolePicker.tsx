"use client";

import { useState } from "react";
import { FiSave, FiTag } from "react-icons/fi";
import { setMemberRoles } from "@/app/_actions/roles";
import Caption from "@/app/_components/Caption";
import { DEMOTE_REASONS, removesRole } from "@/lib/moderationReasons";
import type { RoleBadge, RoleInfo } from "@/lib/roles";
import { FormMessage, SubmitButton } from "../account/FormParts";
import { useAccountForm } from "../account/useAccountForm";
import ReasonPicker from "../ReasonPicker";
import { captionButton } from "../ui";
import RoleDot from "./RoleDot";

type MemberRolePickerProps = {
  slug: string;
  userId: string;
  // The roles the viewer may hand out.
  roles: RoleInfo[];
  held: RoleBadge[];
};

// A menu of checkboxes that sets all the roles of one member at once. Taking a role away
// asks for a reason: if the member loses every permission, they read it at once.
export default function MemberRolePicker({
  slug,
  userId,
  roles,
  held,
}: MemberRolePickerProps) {
  const { state, pending, formProps } = useAccountForm(
    setMemberRoles.bind(null, slug, userId),
    { resetOnSuccess: false },
  );
  const heldIds = held.map((role) => role.id);
  const [chosen, setChosen] = useState<string[]>(heldIds);
  const [reason, setReason] = useState("");
  const asksReason = removesRole(heldIds, chosen);

  function toggle(id: string, on: boolean) {
    setChosen((current) =>
      on ? [...current, id] : current.filter((item) => item !== id),
    );
  }

  return (
    <details className="relative">
      <summary
        aria-label="Gán vai trò"
        title="Gán vai trò"
        className={`${captionButton} cursor-pointer list-none`}
      >
        <FiTag aria-hidden="true" />
        <Caption>Vai trò</Caption>
      </summary>
      <form
        {...formProps}
        className="absolute right-0 z-10 mt-2 flex w-72 flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-950"
      >
        <FormMessage state={state} />
        <div className="flex max-h-60 flex-col gap-1 overflow-y-auto">
          {roles.map((role) => (
            <label key={role.id} className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                name="member_roles"
                value={role.id}
                checked={chosen.includes(role.id)}
                onChange={(event) =>
                  toggle(role.id, event.currentTarget.checked)
                }
                className="h-4 w-4 accent-teal-700 dark:accent-teal-400"
              />
              <RoleDot color={role.color} />
              <span className="min-w-0 truncate">{role.name}</span>
            </label>
          ))}
        </div>
        {asksReason ? (
          <>
            <input type="hidden" name="reason" value={reason} />
            <ReasonPicker
              value={reason}
              onChange={setReason}
              presets={DEMOTE_REASONS}
              required={false}
              label="Lý do gỡ vai trò"
              readerHint="Bắt buộc nếu người này mất hết quyền quản trị; họ sẽ thấy lý do."
              error={state.fieldErrors?.reason}
            />
          </>
        ) : null}
        <SubmitButton pending={pending} icon={FiSave}>
          Lưu
        </SubmitButton>
      </form>
    </details>
  );
}
