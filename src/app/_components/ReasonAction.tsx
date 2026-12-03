"use client";

import { type ReactNode, useState, useTransition } from "react";
import type { FormState } from "@/lib/account";
import { reasonReady } from "@/lib/moderationReasons";
import Caption from "./Caption";
import ConfirmDialog from "./ConfirmDialog";
import ReasonPicker from "./ReasonPicker";
import { captionButton, iconButton } from "./ui";

type ReasonActionProps = {
  // The icon-only trigger, named for screen readers and tooltips.
  label: string;
  icon: ReactNode;
  // A short word under the icon on a phone (see Caption).
  caption?: string;
  title: string;
  // What will happen, above the reason field.
  children: ReactNode;
  confirmLabel: string;
  presets: readonly string[];
  readerHint?: string;
  action: (reason: string) => Promise<FormState>;
  className?: string;
};

// An icon button for a moderation step the affected person must understand: the dialog
// asks for a reason (5 characters at least) before the Server Action runs.
export default function ReasonAction({
  label,
  icon,
  caption,
  title,
  children,
  confirmLabel,
  presets,
  readerHint,
  action,
  className = caption ? captionButton : iconButton,
}: ReasonActionProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function close() {
    setOpen(false);
    setError(undefined);
  }

  function confirm() {
    startTransition(async () => {
      const state = await action(reason.trim());
      const failure = state.error ?? Object.values(state.fieldErrors ?? {})[0];
      if (failure) {
        setError(failure);
        return;
      }
      close();
      setReason("");
    });
  }

  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setOpen(true)}
        className={className}
      >
        {icon}
        {caption ? <Caption>{caption}</Caption> : null}
      </button>
      <ConfirmDialog
        open={open}
        title={title}
        confirmLabel={pending ? "Đang xử lý…" : confirmLabel}
        confirmIcon={icon}
        pending={pending}
        confirmDisabled={!reasonReady(reason)}
        error={error}
        onConfirm={confirm}
        onClose={close}
      >
        {children}
        <ReasonPicker
          value={reason}
          onChange={setReason}
          presets={presets}
          readerHint={readerHint}
        />
      </ConfirmDialog>
    </>
  );
}
