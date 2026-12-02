import Link from "next/link";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiCircle,
  FiXCircle,
} from "react-icons/fi";
import { panel } from "@/app/_components/ui";
import type { LegalChecklist } from "@/lib/platformAdmin";

const ROWS: {
  key: keyof Omit<LegalChecklist, "ready">;
  label: string;
  required: boolean;
}[] = [
  { key: "legal_name", label: "Có tên pháp lý", required: true },
  {
    key: "identifier",
    label: "Có mã số thuế hoặc số giấy phép",
    required: true,
  },
  {
    key: "tax_code_free",
    label: "Mã số thuế chưa thuộc tổ chức đã xác minh khác",
    required: true,
  },
  {
    key: "representative",
    label: "Có người đại diện (nên có)",
    required: false,
  },
];

// What verification needs, checked by the backend with the same rule it enforces.
// Open reports about the organization show above it.
export default function LegalChecklistCard({
  checklist,
  openReports,
  orgId,
  canReadReports,
}: {
  checklist: LegalChecklist | null | undefined;
  openReports: number;
  orgId: string;
  canReadReports: boolean;
}) {
  return (
    <section className={`${panel} flex flex-col gap-3 p-4`}>
      {openReports > 0 ? (
        <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400">
          <FiAlertTriangle aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>
            {openReports} báo cáo vi phạm đang mở.{" "}
            {canReadReports ? (
              <Link
                href={`/platform/reports?org_id=${orgId}`}
                className="font-semibold underline"
              >
                Xem báo cáo
              </Link>
            ) : null}
          </span>
        </div>
      ) : null}
      {checklist ? (
        <>
          <h2 className="font-bold text-slate-900 dark:text-slate-100">
            Hồ sơ pháp lý
          </h2>
          <ul className="flex flex-col gap-2 text-sm">
            {ROWS.map(({ key, label, required }) => {
              const ok = checklist[key];
              const Icon = ok ? FiCheckCircle : required ? FiXCircle : FiCircle;
              const tone = ok
                ? "text-green-700 dark:text-green-400"
                : required
                  ? "text-red-700 dark:text-red-400"
                  : "text-slate-400 dark:text-slate-500";
              return (
                <li key={key} className="flex items-start gap-2">
                  <Icon
                    aria-hidden="true"
                    className={`mt-0.5 shrink-0 ${tone}`}
                  />
                  <span className="text-slate-700 dark:text-slate-300">
                    {label}
                    <span className="sr-only">
                      {ok ? ": đạt" : ": chưa đạt"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p
            className={`text-sm font-semibold ${
              checklist.ready
                ? "text-green-700 dark:text-green-400"
                : "text-amber-700 dark:text-amber-400"
            }`}
          >
            {checklist.ready
              ? "Đủ điều kiện xác minh."
              : "Chưa đủ điều kiện xác minh."}
          </p>
        </>
      ) : null}
    </section>
  );
}
