"use client";

import { useActionState } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import {
  grantPlatformAdmin,
  revokePlatformAdmin,
} from "@/app/_actions/platformAdmin";
import { inputField, neutralButton, primaryButton } from "@/app/_components/ui";
import type { FormState } from "@/lib/account";

const initial: FormState = {};

export function GrantAdminForm() {
  const [state, action, pending] = useActionState(grantPlatformAdmin, initial);
  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Email tài khoản</span>
        <input name="email" type="email" required className={inputField} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Vai trò nền tảng</span>
        <select
          name="role"
          className={inputField}
          defaultValue="platform_moderator"
        >
          <option value="platform_moderator">Kiểm duyệt viên nền tảng</option>
          <option value="platform_admin">Quản trị viên nền tảng</option>
        </select>
      </label>
      {state.error ? (
        <p className="text-sm font-semibold text-red-700 dark:text-red-400">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-sm font-semibold text-green-700 dark:text-green-400">
          {state.success}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={primaryButton}>
        <FiPlus aria-hidden="true" /> {pending ? "Đang cấp…" : "Cấp quyền"}
      </button>
    </form>
  );
}

export function RevokeAdminButton({ userId }: { userId: string }) {
  async function revoke() {
    await revokePlatformAdmin(userId);
  }
  return (
    <form action={revoke}>
      <button type="submit" className={neutralButton}>
        <FiX aria-hidden="true" /> Thu hồi
      </button>
    </form>
  );
}
