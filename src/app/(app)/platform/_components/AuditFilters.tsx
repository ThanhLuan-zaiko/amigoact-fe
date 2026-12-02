import Link from "next/link";
import { FiDownload, FiFilter, FiX } from "react-icons/fi";
import {
  inputField,
  mutedText,
  neutralButton,
  primaryButton,
} from "@/app/_components/ui";
import { auditActionLabel } from "@/lib/chartText";
import { AUDIT_ACTIONS, CHIP_TONES, withoutParam } from "@/lib/platformView";

const BASE = "/platform/audit-logs";

// Filter form of the audit log. The organization and actor filters come from
// links on the rows and show as removable chips.
export default function AuditFilters({
  params,
  orgName,
  actorName,
  exportHref,
}: {
  params: URLSearchParams;
  orgName: string | null;
  actorName: string | null;
  exportHref?: string;
}) {
  const chips = [
    params.get("org_id")
      ? { key: "org_id", label: `Tổ chức: ${orgName ?? "đã chọn"}` }
      : null,
    params.get("actor_id")
      ? { key: "actor_id", label: `Người thực hiện: ${actorName ?? "đã chọn"}` }
      : null,
  ].filter((chip) => chip !== null);
  return (
    <div className="flex flex-col gap-3">
      <form
        action={BASE}
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto_auto]"
      >
        {["org_id", "actor_id"].map((key) =>
          params.get(key) ? (
            <input
              key={key}
              type="hidden"
              name={key}
              value={params.get(key) ?? ""}
            />
          ) : null,
        )}
        <select
          name="action"
          aria-label="Loại thao tác"
          defaultValue={params.get("action") ?? ""}
          className={`${inputField} sm:col-span-2 lg:col-span-1`}
        >
          <option value="">Mọi thao tác</option>
          {AUDIT_ACTIONS.map((action) => (
            <option key={action} value={action}>
              {auditActionLabel(action)}
            </option>
          ))}
        </select>
        <input
          type="date"
          name="from"
          aria-label="Từ ngày"
          title="Từ ngày"
          defaultValue={params.get("from") ?? ""}
          className={inputField}
        />
        <input
          type="date"
          name="to"
          aria-label="Đến ngày"
          title="Đến ngày"
          defaultValue={params.get("to") ?? ""}
          className={inputField}
        />
        <select
          name="result"
          aria-label="Kết quả"
          defaultValue={params.get("result") ?? ""}
          className={inputField}
        >
          <option value="">Mọi kết quả</option>
          <option value="allowed">Thành công</option>
          <option value="denied">Bị từ chối quyền</option>
        </select>
        <button type="submit" className={primaryButton}>
          <FiFilter aria-hidden="true" /> Lọc
        </button>
        {exportHref ? (
          <a href={exportHref} download className={neutralButton}>
            <FiDownload aria-hidden="true" /> CSV
          </a>
        ) : null}
      </form>
      {chips.length > 0 || params.size > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <Link
              key={chip.key}
              href={`${BASE}${withoutParam(params, chip.key)}`}
              className={`${CHIP_TONES.violet} gap-1 hover:underline`}
              aria-label={`Bỏ lọc ${chip.label}`}
            >
              {chip.label} <FiX aria-hidden="true" />
            </Link>
          ))}
          <Link href={BASE} className={`${mutedText} hover:underline`}>
            Xóa bộ lọc
          </Link>
        </div>
      ) : null}
    </div>
  );
}
