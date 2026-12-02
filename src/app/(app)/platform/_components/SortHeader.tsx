import Link from "next/link";
import { FiArrowDown, FiArrowUp } from "react-icons/fi";
import { nextSort, type SortState } from "@/lib/platformInsights";

// A table column header that sorts the list through the address, so the sorted
// view can be shared and survives a reload.
export default function SortHeader({
  label,
  column,
  current,
  path,
  params,
  align = "left",
}: {
  label: string;
  column: string;
  current: SortState;
  path: string;
  params: URLSearchParams;
  align?: "left" | "right";
}) {
  const next = nextSort(current, column);
  const query = new URLSearchParams(params);
  query.set("sort", next.sort);
  query.set("dir", next.dir);
  query.delete("page");
  const active = current.sort === column;
  const Arrow = current.dir === "asc" ? FiArrowUp : FiArrowDown;
  return (
    <th
      scope="col"
      aria-sort={
        active ? (current.dir === "asc" ? "ascending" : "descending") : "none"
      }
      className={`px-3 py-2.5 font-semibold ${align === "right" ? "text-right" : "text-left"}`}
    >
      <Link
        href={`${path}?${query}`}
        className={`inline-flex items-center gap-1 hover:text-violet-700 dark:hover:text-violet-400 ${
          active ? "text-violet-700 dark:text-violet-400" : ""
        }`}
      >
        {label}
        {active ? <Arrow aria-hidden="true" /> : null}
      </Link>
    </th>
  );
}
