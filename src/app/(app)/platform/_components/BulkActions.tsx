"use client";

import { useEffect, useState, useTransition } from "react";
import { FiCheckSquare, FiLayers, FiSliders } from "react-icons/fi";
import { type BulkState, bulkModerate } from "@/app/_actions/platformExtra";
import ConfirmDialog from "@/app/_components/ConfirmDialog";
import SelectMenu from "@/app/_components/SelectMenu";
import { inputField, mutedText, neutralButton } from "@/app/_components/ui";
import {
  BULK_ACTIONS,
  HIDE_REASONS,
  MAX_BULK,
  SUSPEND_REASONS,
} from "@/lib/platformActions";

export const BULK_FORM = "platform-bulk";
const BOXES = `input[form="${BULK_FORM}"][name="org_id"]`;

function boxes(): HTMLInputElement[] {
  return Array.from(document.querySelectorAll<HTMLInputElement>(BOXES));
}

// Pick organizations with the row checkboxes, then run one moderation action on
// all of them. Each organization still gets its own audit row and notice; the
// dialog repeats how many will change, and suspending asks for the count typed.
export default function BulkActions({
  permissions,
}: {
  permissions: string[];
}) {
  const actions = BULK_ACTIONS.filter((item) =>
    permissions.includes(item.permission),
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [action, setAction] = useState(actions[0]?.value ?? "");
  const [reason, setReason] = useState("");
  const [typed, setTyped] = useState("");
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<BulkState>();
  const [pending, startTransition] = useTransition();
  const chosen = actions.find((item) => item.value === action);

  useEffect(() => {
    // The phone list and the table both carry a box per row; count each id once.
    const read = () =>
      setSelected([
        ...new Set(
          boxes()
            .filter((box) => box.checked)
            .map((box) => box.value),
        ),
      ]);
    document.addEventListener("change", read);
    read();
    return () => document.removeEventListener("change", read);
  }, []);

  if (!chosen) return null;
  const allChecked =
    selected.length > 0 &&
    selected.length === new Set(boxes().map((box) => box.value)).size;
  const reasonShort = chosen.needsReason && reason.trim().length < 5;
  const presets =
    action === "suspend"
      ? SUSPEND_REASONS
      : action === "hide"
        ? HIDE_REASONS
        : [];

  function toggleAll() {
    const next = !allChecked;
    for (const box of boxes()) box.checked = next;
    setSelected(next ? [...new Set(boxes().map((box) => box.value))] : []);
  }

  function run() {
    startTransition(async () => {
      try {
        const state = await bulkModerate(selected, action, reason);
        setResult(state);
        if (!state.error) {
          for (const box of boxes()) box.checked = false;
          setSelected([]);
          setReason("");
          setOpen(false);
          setTyped("");
        }
      } catch {
        setResult({ error: "Mất kết nối. Hãy kiểm tra rồi thử lại." });
      }
    });
  }

  return (
    <form
      id={BULK_FORM}
      onSubmit={(event) => {
        event.preventDefault();
        setResult(undefined);
        setOpen(true);
      }}
      // Opaque, so rows scrolling underneath do not show through (the plain panel is
      // translucent in dark mode). It stays under the header while the table scrolls.
      className="sticky top-16 z-[8] flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:flex-wrap sm:items-center dark:border-slate-800 dark:bg-slate-900"
    >
      <button type="button" onClick={toggleAll} className={neutralButton}>
        <FiCheckSquare aria-hidden="true" />
        {allChecked ? "Bỏ chọn trang này" : "Chọn cả trang"}
      </button>
      <span className={mutedText} aria-live="polite">
        Đã chọn {selected.length}
        {selected.length > MAX_BULK ? ` (tối đa ${MAX_BULK} mỗi lần)` : ""}
      </span>
      <SelectMenu
        label="Thao tác hàng loạt"
        hideLabel
        icon={<FiSliders />}
        value={action}
        onChange={setAction}
        options={actions.map((item) => ({
          value: item.value,
          label: item.label,
        }))}
        className="sm:w-60"
      />
      <button
        type="submit"
        disabled={selected.length === 0 || selected.length > MAX_BULK}
        className={neutralButton}
      >
        <FiLayers aria-hidden="true" /> Áp dụng
      </button>
      {result?.summary ? (
        <output className="block w-full text-sm">
          <p className="font-semibold text-green-700 dark:text-green-400">
            {result.summary}
          </p>
          {result.failures?.map((item) => (
            <p
              key={item.message}
              className="text-amber-700 dark:text-amber-400"
            >
              {item.count} tổ chức: {item.message}
            </p>
          ))}
        </output>
      ) : null}
      <ConfirmDialog
        open={open}
        title={`${chosen.label}: ${selected.length} tổ chức`}
        confirmLabel={pending ? "Đang xử lý…" : chosen.label}
        pending={pending}
        confirmDisabled={
          reasonShort ||
          (chosen.danger && typed.trim() !== String(selected.length))
        }
        error={result?.error}
        onConfirm={run}
        onClose={() => {
          setOpen(false);
          setTyped("");
        }}
      >
        <p>
          Mỗi tổ chức được xử lý riêng, ghi nhật ký riêng và chủ sở hữu nhận
          thông báo như khi làm từng tổ chức. Tổ chức không hợp lệ (đã ở trạng
          thái này, đã xóa, thiếu hồ sơ) sẽ được bỏ qua và báo lại.
        </p>
        {presets.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setReason(preset)}
                aria-pressed={reason === preset}
                className="rounded-sm border border-slate-200 px-2 py-1 text-xs hover:border-violet-300 dark:border-slate-800"
              >
                {preset}
              </button>
            ))}
          </div>
        ) : null}
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {chosen.needsReason
              ? "Lý do (bắt buộc, ít nhất 5 ký tự)"
              : "Ghi chú (không bắt buộc)"}
          </span>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.currentTarget.value)}
            rows={3}
            maxLength={1000}
            className={inputField}
          />
        </label>
        {chosen.danger ? (
          <label className="flex flex-col gap-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Gõ số {selected.length} để xác nhận
            </span>
            <input
              value={typed}
              onChange={(event) => setTyped(event.currentTarget.value)}
              inputMode="numeric"
              autoComplete="off"
              className={inputField}
            />
          </label>
        ) : null}
      </ConfirmDialog>
    </form>
  );
}
