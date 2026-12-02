"use client";

import { useId, useRef, useState, useTransition } from "react";
import { FiFlag, FiSend } from "react-icons/fi";
import { fileReport } from "@/app/_actions/platformExtra";
import {
  REPORT_REASON_LABELS,
  REPORT_REASONS,
  type ReportTargetType,
} from "@/lib/platformInsights";
import DialogCloseButton from "./DialogCloseButton";
import {
  inputField,
  mutedText,
  primaryButton,
  secondaryButton,
  sectionTitle,
} from "./ui";

// Lets a signed-in person report an organization or a post to the platform team.
const WHAT: Record<ReportTargetType, string> = {
  organization: "tổ chức này",
  post: "bài viết này",
  comment: "bình luận này",
  user: "hồ sơ này",
};

export default function ReportButton({
  targetType,
  targetId,
  compact = false,
  meta = false,
}: {
  targetType: ReportTargetType;
  targetId: string;
  compact?: boolean;
  // A small text button for a row of comment actions.
  meta?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<string>();
  const [pending, startTransition] = useTransition();
  const what = WHAT[targetType];

  function open() {
    setError(undefined);
    setDone(undefined);
    dialogRef.current?.showModal();
  }

  function submit() {
    startTransition(async () => {
      try {
        const state = await fileReport(targetType, targetId, reason, details);
        const failure =
          state.error ?? Object.values(state.fieldErrors ?? {})[0];
        if (failure) {
          setError(failure);
          return;
        }
        setDone(state.success);
        setReason("");
        setDetails("");
      } catch {
        setError("Không gửi được báo cáo. Hãy kiểm tra kết nối rồi thử lại.");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={`Báo cáo ${what}`}
        title="Báo cáo vi phạm"
        className={
          compact
            ? "inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-red-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-red-400"
            : meta
              ? "font-semibold transition-colors hover:text-red-700 dark:hover:text-red-400"
              : "inline-flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-red-700 dark:text-slate-400 dark:hover:text-red-400"
        }
      >
        {meta ? null : <FiFlag aria-hidden="true" />}
        {compact ? null : meta ? "Báo cáo" : "Báo cáo vi phạm"}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-slate-200 bg-white p-0 text-slate-900 shadow-sm backdrop:bg-slate-900/50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
      >
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="flex items-start gap-3">
            <h2 id={titleId} className={`${sectionTitle} flex-1`}>
              Báo cáo {what}
            </h2>
            <DialogCloseButton onClick={() => dialogRef.current?.close()} />
          </div>
          {done ? (
            <p className="text-sm font-semibold text-green-700 dark:text-green-400">
              {done}
            </p>
          ) : (
            <>
              <p className={mutedText}>
                Đội vận hành AmigoACT sẽ xem xét. Người bị báo cáo không biết ai
                đã báo cáo.
              </p>
              <fieldset className="flex flex-col gap-1.5">
                <legend className="mb-1 text-sm font-semibold">Lý do</legend>
                {REPORT_REASONS.map((value) => (
                  <label
                    key={value}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="radio"
                      name={`${titleId}-reason`}
                      value={value}
                      checked={reason === value}
                      onChange={() => setReason(value)}
                      className="accent-teal-700 dark:accent-teal-400"
                    />
                    {REPORT_REASON_LABELS[value]}
                  </label>
                ))}
              </fieldset>
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold">
                  Mô tả thêm (không bắt buộc)
                </span>
                <textarea
                  value={details}
                  onChange={(event) => setDetails(event.currentTarget.value)}
                  rows={3}
                  maxLength={1000}
                  className={inputField}
                />
              </label>
            </>
          )}
          {error ? (
            <p className="text-sm font-semibold text-red-700 dark:text-red-400">
              {error}
            </p>
          ) : null}
          {done ? null : (
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className={secondaryButton}
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={pending || !reason}
                className={`${primaryButton} disabled:opacity-50`}
              >
                <FiSend aria-hidden="true" />
                {pending ? "Đang gửi…" : "Gửi báo cáo"}
              </button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
