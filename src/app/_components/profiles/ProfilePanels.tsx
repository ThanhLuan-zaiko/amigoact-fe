import Link from "next/link";
import { FiClock, FiFlag, FiLock, FiMail } from "react-icons/fi";
import type { PublicProfile } from "@/lib/profiles";
import { profileHoursText } from "@/lib/profiles";
import IconStat from "../IconStat";
import { mutedText, tagChip } from "../ui";
import ProfileAvatar from "./ProfileAvatar";

// Presentational pieces of the public profile, shared by the full page and the
// quick preview dialog. They render in both server and client components.

export function ProfileIdentity({
  profile,
  size = "md",
}: {
  profile: PublicProfile;
  size?: "md" | "lg";
}) {
  return (
    <div className="flex items-center gap-3">
      <ProfileAvatar
        name={profile.fullName}
        url={profile.avatarUrl}
        size={size}
      />
      <div className="min-w-0">
        <p className="truncate text-base font-bold text-slate-900 dark:text-slate-100">
          {profile.fullName}
        </p>
        {profile.isSelf ? (
          <p className={mutedText}>Đây là hồ sơ của bạn</p>
        ) : null}
      </div>
    </div>
  );
}

export function ProfileStatsRow({ profile }: { profile: PublicProfile }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <IconStat icon={FiClock} label="Tổng giờ tình nguyện">
        <span className="font-semibold text-slate-900 dark:text-slate-100">
          {profileHoursText(profile.totalHours)}
        </span>
      </IconStat>
      <IconStat icon={FiFlag} label="Hoạt động đã tham gia">
        <span className="font-semibold text-slate-900 dark:text-slate-100">
          {profile.activitiesJoined} hoạt động
        </span>
      </IconStat>
    </div>
  );
}

// The email row, rendered only when the owner opted in to show it. The link
// opens the visitor's mail app, like the contact links of an organization.
export function ProfileEmail({ profile }: { profile: PublicProfile }) {
  if (!profile.email) {
    return null;
  }
  return (
    <IconStat icon={FiMail} label="Email liên hệ">
      <a
        href={`mailto:${profile.email}`}
        className="break-all font-semibold text-teal-700 transition-colors hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
      >
        {profile.email}
      </a>
    </IconStat>
  );
}

export function ProfileInterests({ profile }: { profile: PublicProfile }) {
  if (profile.interests.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {profile.interests.map((interest) => (
        <span key={interest} className={tagChip}>
          {interest}
        </span>
      ))}
    </div>
  );
}

export function ProfileOrganizations({ profile }: { profile: PublicProfile }) {
  if (profile.organizations.length === 0) {
    return <p className={mutedText}>Chưa tham gia tổ chức nào.</p>;
  }
  return (
    <ul className="flex flex-col divide-y divide-slate-200 dark:divide-slate-800">
      {profile.organizations.map((org) => (
        <li key={org.slug}>
          <Link
            href={`/org/${org.slug}`}
            className="flex items-center gap-3 py-2.5 font-semibold text-slate-700 transition-colors hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-400"
          >
            {org.logoUrl ? (
              // biome-ignore lint/performance/noImgElement: the picture is a same-origin proxy path.
              <img
                src={org.logoUrl}
                alt=""
                className="h-8 w-8 shrink-0 rounded-md border border-slate-200 object-cover dark:border-slate-800"
              />
            ) : null}
            <span className="min-w-0 truncate">{org.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function HiddenProfileNotice() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
      <FiLock
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-slate-500 dark:text-slate-400"
      />
      <div>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Hồ sơ này đang được ẩn
        </p>
        <p className={mutedText}>
          Người dùng đã chọn không chia sẻ thông tin hoạt động tình nguyện của
          mình.
        </p>
      </div>
    </div>
  );
}
