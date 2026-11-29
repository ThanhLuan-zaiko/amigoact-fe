import Link from "next/link";
import { Suspense } from "react";
import { FiChevronRight, FiHash, FiUsers } from "react-icons/fi";
import { feedTagHref } from "@/lib/tagLinks";
import IconTile from "./IconTile";
import SuggestedOrganizations from "./organizations/SuggestedOrganizations";
import { mutedText, panel, sectionTitle, tagLink } from "./ui";

type RightRailProps = {
  popularTags: string[];
};

function SectionLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="text-slate-500 transition-colors hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-400"
    >
      <FiChevronRight aria-hidden="true" />
    </Link>
  );
}

// The rail is where people explore: suggested organizations and popular tags.
// Activities show inside the posts about them, and searching happens in the header.
export default function RightRail({ popularTags }: RightRailProps) {
  return (
    <div className="flex flex-col gap-4">
      <section className={`${panel} flex flex-col gap-3 p-4`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <IconTile icon={FiUsers} tone="indigo" size="sm" />
            <h2 className={sectionTitle}>Tổ chức gợi ý</h2>
          </div>
          <SectionLink href="/?tab=orgs" label="Xem tất cả tổ chức" />
        </div>
        <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
          <SuggestedOrganizations />
        </Suspense>
      </section>

      <section className={`${panel} flex flex-col gap-3 p-4`}>
        <div className="flex items-center gap-2.5">
          <IconTile icon={FiHash} tone="teal" size="sm" />
          <h2 className={sectionTitle}>Thẻ phổ biến</h2>
        </div>
        {popularTags.length === 0 ? (
          <p className={mutedText}>Chưa có thẻ nào.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {popularTags.map((tag) => (
              <li key={tag}>
                <Link href={feedTagHref(tag)} className={tagLink}>
                  #{tag}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
