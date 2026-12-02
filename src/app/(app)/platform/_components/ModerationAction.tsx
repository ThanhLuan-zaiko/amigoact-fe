"use client";

import { type ReactNode, useState, useTransition } from "react";
import ConfirmDialog from "@/app/_components/ConfirmDialog";
import { dangerButton, inputField, neutralButton } from "@/app/_components/ui";
import type { FormState } from "@/lib/account";

type Props = {
  label: string;
  icon: ReactNode;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  textLabel: string;
  requireText?: boolean;
  // Ready-made reasons the moderator can tap instead of typing.
  presets?: readonly string[];
  // The moderator types this exact text before a heavy action goes through.
  typeToConfirm?: string;
  // Destructive actions get a red trigger button.
  danger?: boolean;
  action: (text: string) => Promise<FormState>;
};

const MIN_REASON = 5;

export default function ModerationAction({
  label,
  icon,
  title,
  children,
  confirmLabel,
  textLabel,
  requireText = false,
  presets = [],
  typeToConfirm,
  danger = false,
  action,
}: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const length = text.trim().length;
  const blocked =
    (requireText && length < MIN_REASON) ||
    (typeToConfirm !== undefined && typed.trim() !== typeToConfirm);

  function close() {
    setOpen(false);
    setError(undefined);
    setTyped("");
  }

  function confirm() {
    startTransition(async () => {
      const state = await action(text.trim());
      const failure = state.error ?? Object.values(state.fieldErrors ?? {})[0];
      if (failure) {
        setError(failure);
        return;
      }
      close();
      setText("");
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={danger ? dangerButton : neutralButton}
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
        confirmDisabled={blocked}
        error={error}
        onConfirm={confirm}
        onClose={close}
      >
        {children}
        {presets.length > 0 ? (
          <fieldset className="flex flex-wrap gap-1.5">
            <legend className="sr-only">Lý do mẫu</legend>
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setText(preset)}
                aria-pressed={text === preset}
                className={`rounded-sm border px-2 py-1 text-xs font-medium transition-colors ${
                  text === preset
                    ? "border-violet-700 bg-violet-50 text-violet-700 dark:border-violet-400 dark:bg-violet-950/40 dark:text-violet-400"
                    : "border-slate-200 text-slate-600 hover:border-violet-300 dark:border-slate-800 dark:text-slate-300"
                }`}
              >
                {preset}
              </button>
            ))}
          </fieldset>
        ) : null}
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {textLabel}
          </span>
          <textarea
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
            rows={3}
            maxLength={1000}
            className={inputField}
          />
          <span className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              {requireText
                ? length < MIN_REASON
                  ? `Bắt buộc, cần thêm ${MIN_REASON - length} ký tự.`
                  : "Chủ sở hữu sẽ thấy lý do này."
                : "Không bắt buộc."}
            </span>
            <span>{length}/1000</span>
          </span>
        </label>
        {typeToConfirm !== undefined ? (
          <label className="flex flex-col gap-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Gõ <span className="font-mono">{typeToConfirm}</span> để xác nhận
            </span>
            <input
              value={typed}
              onChange={(event) => setTyped(event.currentTarget.value)}
              autoComplete="off"
              className={inputField}
            />
          </label>
        ) : null}
      </ConfirmDialog>
    </>
  );
}
