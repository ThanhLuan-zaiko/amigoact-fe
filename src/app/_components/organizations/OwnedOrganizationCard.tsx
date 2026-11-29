import Link from "next/link";
import { FiSettings, FiUsers } from "react-icons/fi";
import { avatarSurface } from "@/lib/domainPalette";
import { focusClass } from "@/lib/focus";
import {
  initials,
  JOIN_POLICY_LABELS,
  type MyOrganization,
  ORG_TYPE_LABELS,
} from "@/lib/organizations";
import { orgBase } from "@/lib/orgRoutes";
import { sizedSrc, srcSetFor } from "@/lib/pictureSizes";
import IconStat from "../IconStat";
import { mutedText, panel, secondaryButton } from "../ui";

// The cover is a banner at the top. Without one, the logo or the initials lead the card.
export default function OwnedOrganizationCard({
  organization,
}: {
  organization: MyOrganization;
}) {
  const href = orgBase(organization.slug, true);
  return (
    <div className={`${panel} flex min-w-0 flex-col overflow-hidden`}>
      {organization.cover_url ? (
        // biome-ignore lint/performance/noImgElement: the picture is a same-origin proxy path.
        <img
          src={sizedSrc(organization.cover_url, 640)}
          srcSet={srcSetFor(organization.cover_url)}
          sizes="(min-width: 1280px) 440px, (min-width: 640px) 50vw, 100vw"
          alt=""
          className={`h-24 w-full object-cover sm:h-28 ${focusClass(organization.cover_focus)}`}
        />
      ) : null}
      <div className="flex min-w-0 flex-col gap-3 p-4">
        <div className="flex min-w-0 items-center gap-3">
          {organization.logo_url ? (
            // biome-ignore lint/performance/noImgElement: the picture is a same-origin proxy path.
            <img
              src={sizedSrc(organization.logo_url, 320)}
              alt=""
              className={`h-10 w-10 shrink-0 rounded-md border border-slate-300 object-cover dark:border-slate-700 ${focusClass(organization.logo_focus)}`}
            />
          ) : (
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border text-sm font-bold ${avatarSurface(organization.name)}`}
            >
              {initials(organization.name)}
            </div>
          )}
          <Link
            href={href}
            className="min-w-0 truncate font-semibold transition-colors hover:text-indigo-700 dark:hover:text-indigo-400"
          >
            {organization.name}
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={mutedText}>
            {ORG_TYPE_LABELS[organization.org_type]} ·{" "}
            {JOIN_POLICY_LABELS[organization.join_policy]}
          </span>
          <IconStat icon={FiUsers} label="Thành viên">
            {organization.member_count}
          </IconStat>
        </div>
        <Link href={`${href}/settings`} className={`${secondaryButton} w-full`}>
          <FiSettings aria-hidden="true" />
          Quản lý
        </Link>
      </div>
    </div>
  );
}
