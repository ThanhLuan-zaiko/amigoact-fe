"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { FiPlus, FiRefreshCw, FiX } from "react-icons/fi";
import {
  changePlatformRole,
  grantPlatformAdmin,
  revokePlatformAdmin,
} from "@/app/_actions/platformAdmin";
import ConfirmDialog from "@/app/_components/ConfirmDialog";
import ReasonPicker from "@/app/_components/ReasonPicker";
import { inputField, neutralButton, primaryButton } from "@/app/_components/ui";
import type { FormState } from "@/lib/account";
import { PLATFORM_REVOKE_REASONS, reasonReady } from "@/lib/moderationReasons";
import { EXPIRY_CHOICES } from "@/lib/platformInsights";
import { PLATFORM_ROLE_LABELS } from "@/lib/platformView";

const initial: FormState = {};
const errorText = "text-sm font-semibold text-red-700 dark:text-red-400";
const successText = "text-sm font-semibold text-green-700 dark:text-green-400";

function failureOf(state: FormState): string | undefined {
  return state.error ?? Object.values(state.fieldErrors ?? {})[0];
}

export function GrantAdminForm() {
  const [state, action, pending] = useActionState(grantPlatformAdmin, initial);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);
  return (
    <form ref={formRef} action={action} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Email tài khoản</span>
        <input name="email" type="email" required className={inputField} />
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Tài khoản phải đã đăng ký và xác minh email.
        </span>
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
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Thời hạn</span>
        <select name="expiry" className={inputField} defaultValue="never">
          {EXPIRY_CHOICES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Hết hạn thì quyền tự mất, không cần thu hồi.
        </span>
      </label>
      {failureOf(state) ? (
        <p className={errorText}>{failureOf(state)}</p>
      ) : null}
      {state.success ? <p className={successText}>{state.success}</p> : null}
      <button type="submit" disabled={pending} className={primaryButton}>
        <FiPlus aria-hidden="true" /> {pending ? "Đang cấp…" : "Cấp quyền"}
      </button>
    </form>
  );
}

type Dialog = "role" | "revoke" | null;

// Change the role of, or revoke, one platform administrator.
export function AdminRowActions({
  userId,
  name,
  role,
}: {
  userId: string;
  name: string;
  role: string;
}) {
  const other =
    role === "platform_admin" ? "platform_moderator" : "platform_admin";
  const [dialog, setDialog] = useState<Dialog>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<FormState>) {
    startTransition(async () => {
      const failure = failureOf(await action());
      if (failure) {
        setError(failure);
        return;
      }
      setDialog(null);
      setError(undefined);
    });
  }

  function close() {
    setDialog(null);
    setError(undefined);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => setDialog("role")}
        className={neutralButton}
      >
        <FiRefreshCw aria-hidden="true" /> Đổi thành{" "}
        {PLATFORM_ROLE_LABELS[other]}
      </button>
      <button
        type="button"
        onClick={() => setDialog("revoke")}
        className={neutralButton}
      >
        <FiX aria-hidden="true" /> Thu hồi
      </button>
      <ConfirmDialog
        open={dialog === "role"}
        title="Đổi vai trò nền tảng"
        confirmLabel={pending ? "Đang đổi…" : "Đổi vai trò"}
        confirmIcon={<FiRefreshCw />}
        pending={pending}
        error={error}
        onConfirm={() => run(() => changePlatformRole(userId, other))}
        onClose={close}
      >
        {name} sẽ chuyển từ {PLATFORM_ROLE_LABELS[role] ?? role} sang{" "}
        {PLATFORM_ROLE_LABELS[other]}.
        {other === "platform_moderator"
          ? " Kiểm duyệt viên không quản lý được quản trị viên."
          : " Quản trị viên có toàn quyền nền tảng, kể cả cấp và thu hồi quyền."}
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === "revoke"}
        title="Thu hồi quyền quản trị"
        confirmLabel={pending ? "Đang thu hồi…" : "Thu hồi"}
        confirmIcon={<FiX />}
        pending={pending}
        confirmDisabled={!reasonReady(reason)}
        error={error}
        onConfirm={() => run(() => revokePlatformAdmin(userId, reason))}
        onClose={close}
      >
        {name} sẽ mất mọi quyền nền tảng ngay lập tức.
        <ReasonPicker
          value={reason}
          onChange={setReason}
          presets={PLATFORM_REVOKE_REASONS}
          readerHint="Người bị thu hồi sẽ thấy lý do này, nhật ký cũng lưu lại."
          tone="violet"
        />
      </ConfirmDialog>
    </div>
  );
}
