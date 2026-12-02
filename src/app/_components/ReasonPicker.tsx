"use client";

import { useId } from "react";
import { MAX_REASON, reasonShortBy } from "@/lib/moderationReasons";
import { inputField } from "./ui";

const CHIP_TONES = {
  teal: {
    on: "border-teal-700 bg-teal-50 text-teal-700 dark:border-teal-400 dark:bg-teal-950/40 dark:text-teal-400",
    off: "border-slate-200 text-slate-600 hover:border-teal-300 dark:border-slate-800 dark:text-slate-300",
  },
  violet: {
    on: "border-violet-700 bg-violet-50 text-violet-700 dark:border-violet-400 dark:bg-violet-950/40 dark:text-violet-400",
    off: "border-slate-200 text-slate-600 hover:border-violet-300 dark:border-slate-800 dark:text-slate-300",
  },
};

type ReasonPickerProps = {
  value: string;
  onChange: (value: string) => void;
  // Ready-made reasons the moderator can tap instead of typing.
  presets?: readonly string[];
  label?: string;
  required?: boolean;
  // Who will read it, shown once the reason is long enough.
  readerHint?: string;
  // An error for this field from the backend.
  error?: string;
  // Violet inside the platform area, teal elsewhere.
  tone?: keyof typeof CHIP_TONES;
};

// The reason field of a moderation dialog: ready-made reasons, a text area and a counter.
export default function ReasonPicker({
  value,
  onChange,
  presets = [],
  label = "Lý do",
  required = true,
  readerHint = "Người bị ảnh hưởng sẽ thấy lý do này.",
  error,
  tone = "teal",
}: ReasonPickerProps) {
  const fieldId = useId();
  const length = value.trim().length;
  const shortBy = reasonShortBy(value);
  const chips = CHIP_TONES[tone];

  return (
    <div className="flex flex-col gap-2">
      {presets.length > 0 ? (
        <fieldset className="flex flex-wrap gap-1.5">
          <legend className="sr-only">Lý do mẫu</legend>
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              aria-pressed={value === preset}
              className={`rounded-sm border px-2 py-1 text-left text-xs font-medium transition-colors ${
                value === preset ? chips.on : chips.off
              }`}
            >
              {preset}
            </button>
          ))}
        </fieldset>
      ) : null}
      <label htmlFor={fieldId} className="flex flex-col gap-1">
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </span>
      </label>
      <textarea
        id={fieldId}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        rows={3}
        maxLength={MAX_REASON}
        aria-invalid={error ? true : undefined}
        className={inputField}
      />
      <span className="flex justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          {required
            ? shortBy > 0
              ? `Bắt buộc, cần thêm ${shortBy} ký tự.`
              : readerHint
            : readerHint}
        </span>
        <span className="tabular-nums">
          {length}/{MAX_REASON}
        </span>
      </span>
      {error ? (
        <span role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </span>
      ) : null}
    </div>
  );
}
