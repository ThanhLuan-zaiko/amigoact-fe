"use client";

import { type ReactNode, useState, useTransition } from "react";
import ConfirmDialog from "@/app/_components/ConfirmDialog";
import { inputField, neutralButton } from "@/app/_components/ui";
import type { FormState } from "@/lib/account";

type Props = {
  label: string;
  icon: ReactNode;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  textLabel: string;
  requireText?: boolean;
  action: (text: string) => Promise<FormState>;
};

export default function ModerationAction({
  label,
  icon,
  title,
  children,
  confirmLabel,
  textLabel,
  requireText = false,
  action,
}: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const state = await action(text.trim());
      const failure = state.error ?? Object.values(state.fieldErrors ?? {})[0];
      if (failure) {
        setError(failure);
        return;
      }
      setOpen(false);
      setText("");
      setError(undefined);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={neutralButton}
      >
        {icon}
        {label}
      </button>
      <ConfirmDialog
        open={open}
        title={title}
        confirmLabel={pending ? "Đang xử lý…" : confirmLabel}
        confirmIcon={icon}
        pending={pending}
        confirmDisabled={requireText && text.trim().length < 5}
        error={error}
        onConfirm={confirm}
        onClose={() => {
          setOpen(false);
          setError(undefined);
        }}
      >
        {children}
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {textLabel}
          </span>
          <textarea
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
            rows={3}
            className={inputField}
          />
          {requireText ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Bắt buộc, ít nhất 5 ký tự.
            </span>
          ) : null}
        </label>
      </ConfirmDialog>
    </>
  );
}
