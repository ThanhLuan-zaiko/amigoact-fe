import { FiDownload, FiFilter } from "react-icons/fi";
import {
  fieldLabel,
  inputField,
  neutralButton,
  primaryButton,
} from "@/app/_components/ui";
import { ORG_TYPE_LABELS } from "@/lib/organizations";
import { PAGE_SIZES } from "@/lib/platformInsights";
import {
  LEGAL_LABELS,
  ORG_STATE_LABELS,
  VISIBILITY_LABELS,
} from "@/lib/platformView";
import LiveSearchInput from "./LiveSearchInput";

function Select({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value: string;
  options: [string, string][];
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className={fieldLabel}>{label}</span>
      <select name={name} defaultValue={value || "all"} className={inputField}>
        {options.map(([key, title]) => (
          <option key={key} value={key}>
            {title}
          </option>
        ))}
      </select>
    </label>
  );
}

// Search and detailed filters of the organization list. Sorting and page size
// ride along as hidden fields, so filtering keeps the chosen order.
export default function OrgFilterForm({ params }: { params: URLSearchParams }) {
  const get = (key: string) => params.get(key) ?? "";
  const exportQuery = new URLSearchParams(params);
  exportQuery.delete("page");
  exportQuery.delete("size");
  return (
    <form action="/platform/organizations" className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <LiveSearchInput
          label="Tìm tổ chức"
          defaultValue={get("q")}
          placeholder="Tên, đường dẫn hoặc chủ sở hữu"
          className="sm:flex-1"
        />
        <div className="flex gap-2">
          <button type="submit" className={`${primaryButton} flex-1`}>
            <FiFilter aria-hidden="true" /> Áp dụng bộ lọc
          </button>
          <a
            href={`/platform/organizations/export${exportQuery.size ? `?${exportQuery}` : ""}`}
            className={neutralButton}
            download
          >
            <FiDownload aria-hidden="true" /> CSV
          </a>
        </div>
      </div>
      <details
        className="group"
        open={[
          "org_type",
          "created_from",
          "created_to",
          "state",
          "legal_status",
          "visibility",
        ].some((key) => params.has(key))}
      >
        <summary className="cursor-pointer text-sm font-semibold text-violet-700 dark:text-violet-400">
          Bộ lọc chi tiết
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            name="state"
            label="Trạng thái"
            value={get("state")}
            options={[
              ["all", "Mọi trạng thái"],
              ...Object.entries(ORG_STATE_LABELS),
            ]}
          />
          <Select
            name="legal_status"
            label="Pháp lý"
            value={get("legal_status")}
            options={[["all", "Mọi pháp lý"], ...Object.entries(LEGAL_LABELS)]}
          />
          <Select
            name="visibility"
            label="Hiển thị"
            value={get("visibility")}
            options={[
              ["all", "Mọi hiển thị"],
              ...Object.entries(VISIBILITY_LABELS),
            ]}
          />
          <Select
            name="org_type"
            label="Loại tổ chức"
            value={get("org_type")}
            options={[["all", "Mọi loại"], ...Object.entries(ORG_TYPE_LABELS)]}
          />
          <label className="flex flex-col gap-1">
            <span className={fieldLabel}>Tạo từ ngày</span>
            <input
              type="date"
              name="created_from"
              defaultValue={get("created_from")}
              className={inputField}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className={fieldLabel}>Đến ngày</span>
            <input
              type="date"
              name="created_to"
              defaultValue={get("created_to")}
              className={inputField}
            />
          </label>
          <Select
            name="size"
            label="Số dòng mỗi trang"
            value={get("size") || "20"}
            options={PAGE_SIZES.map((size) => [String(size), `${size} dòng`])}
          />
        </div>
      </details>
      {params.get("sort") ? (
        <input type="hidden" name="sort" value={get("sort")} />
      ) : null}
      {params.get("dir") ? (
        <input type="hidden" name="dir" value={get("dir")} />
      ) : null}
    </form>
  );
}
