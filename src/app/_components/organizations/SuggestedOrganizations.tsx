import Link from "next/link";
import { FiUsers } from "react-icons/fi";
import { avatarSurface } from "@/lib/domainPalette";
import { getMyOrganizations, listOrganizations } from "@/lib/organizationApi";
import { initials, JOIN_POLICY_LABELS } from "@/lib/organizations";
import IconStat from "../IconStat";
import { mutedText, tagChip } from "../ui";

const SUGGESTION_COUNT = 5;
// Fetch more than are shown, because the viewer's own organizations are left out.
const FETCH_COUNT = 20;

// Reads the session, so the home page renders it behind a Suspense boundary.
export default async function SuggestedOrganizations() {
  const [page, mine] = await Promise.all([
    listOrganizations("", 0, FETCH_COUNT),
    getMyOrganizations(),
  ]);
  const joined = new Set(mine.map((organization) => organization.id));
  const suggestions = (page?.items ?? [])
    .filter((organization) => !joined.has(organization.id))
    .slice(0, SUGGESTION_COUNT);

  if (suggestions.length === 0) {
    return <p className={mutedText}>Chưa có gợi ý.</p>;
  }
  return (
    <ul className="flex flex-col gap-2.5">
      {suggestions.map((organization) => (
        <li key={organization.id} className="flex min-w-0 items-start gap-2.5">
          <span
            aria-hidden="true"
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${avatarSurface(organization.name)}`}
          >
            {initials(organization.name)}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <Link
              href={`/org/${organization.slug}`}
              className="block truncate text-sm font-semibold transition-colors hover:text-indigo-700 dark:hover:text-indigo-400"
            >
              {organization.name}
            </Link>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={tagChip}>
                {JOIN_POLICY_LABELS[organization.join_policy]}
              </span>
              <IconStat icon={FiUsers} label="Thành viên">
                {organization.member_count}
              </IconStat>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
