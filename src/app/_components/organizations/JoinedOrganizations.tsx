import Link from "next/link";
import { avatarSurface } from "@/lib/domainPalette";
import { getMyOrganizations } from "@/lib/organizationApi";
import { initials } from "@/lib/organizations";
import { orgBase } from "@/lib/orgRoutes";

// Reads the session, so the app layout renders it behind a Suspense boundary.
export default async function JoinedOrganizations() {
  const organizations = (await getMyOrganizations()).filter(
    (organization) => organization.status === "active",
  );
  if (organizations.length === 0) {
    return (
      <p className="px-3 pt-1 text-sm text-slate-500 dark:text-slate-400">
        Chưa tham gia tổ chức nào.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-1">
      {organizations.map((organization) => (
        <li key={organization.id}>
          <Link
            href={orgBase(organization.slug, organization.role === "owner")}
            className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-white hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-indigo-400 dark:focus-visible:outline-indigo-400"
          >
            <span
              aria-hidden="true"
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${avatarSurface(organization.name)}`}
            >
              {initials(organization.name)}
            </span>
            <span className="min-w-0 truncate">{organization.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
