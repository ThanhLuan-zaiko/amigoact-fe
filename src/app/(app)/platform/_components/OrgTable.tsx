import Link from "next/link";
import { mutedText, panel } from "@/app/_components/ui";
import { formatDate, ORG_TYPE_LABELS, type OrgType } from "@/lib/organizations";
import type { PlatformOrganization } from "@/lib/platformAdmin";
import { formatCount, type SortState } from "@/lib/platformInsights";
import {
  CHIP_TONES,
  LEGAL_LABELS,
  LEGAL_TONES,
  ORG_STATE_LABELS,
  ORG_STATE_TONES,
  orgState,
  orgVisibility,
  VISIBILITY_LABELS,
  VISIBILITY_TONES,
} from "@/lib/platformView";
import { BULK_FORM } from "./BulkActions";
import RowLinks from "./RowLinks";
import SortHeader from "./SortHeader";

const PATH = "/platform/organizations";

function Chips({ org }: { org: PlatformOrganization }) {
  const state = orgState(org);
  const visibility = orgVisibility(org);
  return (
    <span className="flex flex-wrap gap-1">
      {state !== "active" ? (
        <span className={CHIP_TONES[ORG_STATE_TONES[state]]}>
          {ORG_STATE_LABELS[state]}
        </span>
      ) : null}
      <span className={CHIP_TONES[LEGAL_TONES[org.legal_status] ?? "slate"]}>
        {LEGAL_LABELS[org.legal_status] ?? org.legal_status}
      </span>
      {visibility !== "public" ? (
        <span className={CHIP_TONES[VISIBILITY_TONES[visibility]]}>
          {VISIBILITY_LABELS[visibility]}
        </span>
      ) : null}
    </span>
  );
}

// Organizations as a sortable table from md, and as stacked rows on a phone.
export default function OrgTable({
  items,
  sort,
  params,
  from,
  timeZone,
  selectable = false,
}: {
  items: PlatformOrganization[];
  sort: SortState;
  params: URLSearchParams;
  from: URLSearchParams;
  timeZone: string;
  // Row checkboxes for the bulk actions, when the viewer may moderate.
  selectable?: boolean;
}) {
  const link = (id: string) =>
    `${PATH}/${id}${from.size ? `?from=${encodeURIComponent(from.toString())}` : ""}`;
  const type = (org: PlatformOrganization) =>
    ORG_TYPE_LABELS[org.org_type as OrgType] ?? org.org_type;
  const header = { current: sort, path: PATH, params };
  const pickable = (org: PlatformOrganization) => selectable && !org.deleted_at;
  const pick = (org: PlatformOrganization) =>
    pickable(org) ? (
      <input
        type="checkbox"
        name="org_id"
        value={org.id}
        form={BULK_FORM}
        aria-label={`Chọn ${org.name}`}
        className="h-4 w-4 accent-violet-700 dark:accent-violet-400"
      />
    ) : null;
  return (
    <>
      <ul
        className={`${panel} divide-y divide-slate-200 md:hidden dark:divide-slate-800`}
      >
        {items.map((org) => (
          <li key={org.id} className="flex items-start">
            {selectable ? (
              // biome-ignore lint/a11y/noLabelWithoutControl: the box comes from pick(), empty for a deleted organization.
              <label
                className={`flex min-h-11 items-start self-stretch pt-4 pr-2 pl-4 ${pickable(org) ? "cursor-pointer" : ""}`}
              >
                {pick(org)}
              </label>
            ) : null}
            <Link
              href={link(org.id)}
              className="flex min-w-0 flex-1 flex-col gap-2 p-4 transition-colors hover:bg-violet-50 dark:hover:bg-violet-950/40"
            >
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {org.name}
              </span>
              <Chips org={org} />
              <span className={mutedText}>
                {type(org)} · {org.owner_name} · {formatCount(org.member_count)}{" "}
                thành viên · {formatCount(org.activity_count)} hoạt động
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <RowLinks />
      <div className={`${panel} hidden overflow-x-auto md:block`}>
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <tr>
              {selectable ? (
                <th scope="col" className="w-10 px-3 py-2.5">
                  <span className="sr-only">Chọn</span>
                </th>
              ) : null}
              <SortHeader label="Tổ chức" column="name" {...header} />
              <th scope="col" className="px-3 py-2.5 text-left font-semibold">
                Trạng thái
              </th>
              <th scope="col" className="px-3 py-2.5 text-left font-semibold">
                Chủ sở hữu
              </th>
              <SortHeader
                label="Thành viên"
                column="member_count"
                align="right"
                {...header}
              />
              <SortHeader
                label="Hoạt động"
                column="activity_count"
                align="right"
                {...header}
              />
              <SortHeader
                label="Ngày tạo"
                column="created_at"
                align="right"
                {...header}
              />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {items.map((org) => (
              <tr
                key={org.id}
                data-row-link=""
                className="cursor-pointer transition-colors hover:bg-violet-50 has-checked:bg-violet-100 dark:hover:bg-violet-950/40 dark:has-checked:bg-violet-950/70"
              >
                {selectable ? (
                  <td className="p-0">
                    {/* biome-ignore lint/a11y/noLabelWithoutControl: the box comes from pick(), empty for a deleted organization. */}
                    <label className="flex h-full min-h-14 items-center px-3">
                      {pick(org)}
                    </label>
                  </td>
                ) : null}
                <td className="max-w-72 px-3 py-2.5">
                  <Link
                    href={link(org.id)}
                    className="block truncate font-semibold text-slate-900 hover:text-violet-700 dark:text-slate-100 dark:hover:text-violet-400"
                  >
                    {org.name}
                  </Link>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                    /{org.slug} · {type(org)}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <Chips org={org} />
                </td>
                <td className="max-w-56 px-3 py-2.5">
                  <span className="block truncate text-slate-900 dark:text-slate-100">
                    {org.owner_name}
                  </span>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                    {org.owner_email}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums">
                  {formatCount(org.member_count)}
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums">
                  {formatCount(org.activity_count)}
                </td>
                <td className="px-3 py-2.5 text-right whitespace-nowrap text-slate-500 dark:text-slate-400">
                  {formatDate(org.created_at, timeZone)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
