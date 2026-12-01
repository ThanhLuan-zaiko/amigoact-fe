"use client";

import { useState, useTransition } from "react";
import { FiCornerUpLeft, FiSend } from "react-icons/fi";
import {
  requestVerification,
  withdrawVerification,
} from "@/app/_actions/verification";
import type { OrganizationDetail } from "@/lib/organizations";
import { legalDetailsComplete } from "@/lib/platformView";
import { mutedText, neutralButton, secondaryButton } from "../ui";

const notice = "rounded-md border px-3 py-2 text-sm";
const infoNotice = `${notice} border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-400`;
const warnNotice = `${notice} border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400`;

// The owner's side of legal verification, shown under the legal fields.
// It acts on the saved details, so it sits apart from the form's own submit.
export default function VerificationRequest({
  organization,
}: {
  organization: OrganizationDetail;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const status = organization.legal_status;

  function run(
    action: (slug: string) => ReturnType<typeof requestVerification>,
  ) {
    startTransition(async () => {
      const state = await action(organization.slug);
      const failure = state.error ?? Object.values(state.fieldErrors ?? {})[0];
      setMessage(
        failure
          ? { ok: false, text: failure }
          : { ok: true, text: state.success ?? "" },
      );
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {status === "verified" ? (
        <p className={warnNotice}>
          Tổ chức đã được xác minh. Nếu đổi tên pháp lý, mã số thuế hoặc số giấy
          phép, tổ chức sẽ quay về trạng thái chờ xác minh lại.
        </p>
      ) : null}
      {status === "pending" ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className={infoNotice}>Hồ sơ đang chờ đội vận hành xét duyệt.</p>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(withdrawVerification)}
            className={neutralButton}
          >
            <FiCornerUpLeft aria-hidden="true" /> Rút yêu cầu
          </button>
        </div>
      ) : null}
      {status === "none" ? (
        legalDetailsComplete(organization) ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(requestVerification)}
            className={`${secondaryButton} self-start`}
          >
            <FiSend aria-hidden="true" />
            {pending ? "Đang gửi…" : "Gửi yêu cầu xác minh"}
          </button>
        ) : (
          <p className={mutedText}>
            Điền tên pháp lý và mã số thuế hoặc số giấy phép, lưu lại, rồi gửi
            yêu cầu xác minh.
          </p>
        )
      ) : null}
      {message?.text ? (
        <output
          className={`text-sm font-semibold ${message.ok ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}
        >
          {message.text}
        </output>
      ) : null}
    </div>
  );
}
