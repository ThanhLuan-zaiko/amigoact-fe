import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FiCalendar } from "react-icons/fi";
import { requireUser } from "@/lib/auth";
import { canReadMemberProfiles, memberProfilePath } from "@/lib/memberProfile";
import { getMembers, getOrganization, getRoles } from "@/lib/organizationApi";
import { formatDate, initials, pageOffset } from "@/lib/organizations";
import { orgBase } from "@/lib/orgRoutes";
import { orgTopic } from "@/lib/realtime";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import IconStat from "../../../../_components/IconStat";
import MemberActions from "../../../../_components/organizations/MemberActions";
import MemberRoles from "../../../../_components/organizations/MemberRoles";
import PageLinks from "../../../../_components/organizations/PageLinks";
import LiveRefresh from "../../../../_components/realtime/LiveRefresh";
import {
  mutedText,
  panel,
  sectionTitle,
  splitList,
  splitRow,
} from "../../../../_components/ui";

export const metadata: Metadata = { title: "Thành viên | AmigoACT" };

// Someone joined, left, was removed, or changed role.
const MEMBER_EVENTS = ["members.changed", "roles.changed"] as const;

async function MemberList({
  params,
  searchParams,
}: PageProps<"/org/[slug]/members">) {
  const { slug } = await params;
  const offset = pageOffset((await searchParams).page);
  const user = await requireUser(`/org/${slug}/members`);
  const timeZone = await viewerTimeZone();
  const [organization, page, roles] = await Promise.all([
    getOrganization(slug),
    getMembers(slug, offset),
    getRoles(slug),
  ]);
  if (!organization) {
    return null;
  }
  if (!page) {
    return (
      <p className={mutedText}>Chỉ thành viên mới xem được danh sách này.</p>
    );
  }

  // Those who manage members open each member's profile from the list.
  const profileBase = canReadMemberProfiles(organization.viewer)
    ? orgBase(slug, organization.viewer.role === "owner")
    : null;
  return (
    <section className={`${panel} flex flex-col gap-3 p-4 sm:p-6`}>
      <LiveRefresh topic={orgTopic(organization.id)} types={MEMBER_EVENTS} />
      <h2 className={sectionTitle}>Thành viên</h2>
      <ul className={splitList}>
        {page.items.map((member) => (
          <li
            key={member.user_id}
            className={`flex flex-wrap items-center gap-3 py-3 ${splitRow}`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-sm font-bold text-slate-700 dark:border-slate-800 dark:text-slate-300">
              {initials(member.full_name)}
            </div>
            <div className="min-w-0 flex-1 basis-40">
              {profileBase ? (
                <Link
                  href={memberProfilePath(profileBase, member.user_id)}
                  className="block truncate text-sm font-semibold transition-colors hover:text-teal-700 dark:hover:text-teal-400"
                >
                  {member.full_name}
                </Link>
              ) : (
                <p className="truncate text-sm font-semibold">
                  {member.full_name}
                </p>
              )}
              <IconStat icon={FiCalendar} label="Ngày tham gia">
                {formatDate(member.joined_at, timeZone)}
              </IconStat>
            </div>
            <MemberRoles member={member} />
            <MemberActions
              slug={slug}
              viewer={organization.viewer}
              member={member}
              currentUserId={user.id}
              roles={roles}
            />
          </li>
        ))}
      </ul>
      <PageLinks
        path={`/org/${slug}/members`}
        offset={offset}
        total={page.total}
      />
    </section>
  );
}

export default function MembersPage(props: PageProps<"/org/[slug]/members">) {
  return (
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <MemberList {...props} />
    </Suspense>
  );
}
