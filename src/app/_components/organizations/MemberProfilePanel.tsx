import type { IconType } from "react-icons";
import {
  FiAward,
  FiClock,
  FiGift,
  FiHeart,
  FiInfo,
  FiMail,
  FiMapPin,
  FiPhone,
  FiStar,
  FiUser,
} from "react-icons/fi";
import {
  birthDateText,
  GENDER_LABELS,
  type MemberProfile,
  memberHoursText,
} from "@/lib/memberProfile";
import { formatDate } from "@/lib/organizations";
import ProfileAvatar from "../profiles/ProfileAvatar";
import { mutedText, panel, sectionTitle, tagChip } from "../ui";
import MemberRoles from "./MemberRoles";

function Detail({
  icon: Icon,
  label,
  children,
}: {
  icon: IconType;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <Icon
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-slate-400"
      />
      <dt className="sr-only">{label}</dt>
      <dd className="min-w-0 flex-1 text-sm break-words text-slate-700 dark:text-slate-300">
        <span className="block text-xs text-slate-500 dark:text-slate-400">
          {label}
        </span>
        {children}
      </dd>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: IconType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-1 rounded-lg border border-slate-200 px-2 py-3 text-center dark:border-slate-800">
      <Icon
        aria-hidden="true"
        className="size-4 text-teal-700 dark:text-teal-400"
      />
      <span className="text-base font-bold text-slate-900 dark:text-slate-100">
        {value}
      </span>
      <span className="text-xs text-slate-500 dark:text-slate-400">
        {label}
      </span>
    </div>
  );
}

// Who the member is and how to reach them, for those who manage members.
export default function MemberProfilePanel({
  member,
  timeZone,
}: {
  member: MemberProfile;
  timeZone: string;
}) {
  const birthDate = birthDateText(member.date_of_birth);
  return (
    <section className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
      <div className="flex items-center gap-4">
        <ProfileAvatar
          name={member.full_name}
          url={member.avatar_url}
          size="lg"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h1 className="text-xl font-extrabold tracking-tight break-words">
            {member.full_name}
          </h1>
          <MemberRoles member={member} />
          <p className={mutedText}>
            Tham gia ngày {formatDate(member.joined_at, timeZone)}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Stat
          icon={FiStar}
          label="Hoạt động"
          value={String(member.stats.activities_attended)}
        />
        <Stat
          icon={FiClock}
          label="Giờ"
          value={memberHoursText(member.stats.hours)}
        />
        <Stat
          icon={FiAward}
          label="Chứng nhận"
          value={String(member.stats.certificates)}
        />
      </div>
      <div className="flex flex-col gap-1">
        <h2 className={sectionTitle}>Liên hệ</h2>
        <dl className="divide-y divide-slate-200 dark:divide-slate-800">
          <Detail icon={FiMail} label="Email">
            <a
              href={`mailto:${member.email}`}
              className="font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              {member.email}
            </a>
          </Detail>
          <Detail icon={FiPhone} label="Số điện thoại">
            {member.phone ? (
              <a
                href={`tel:${member.phone}`}
                className="font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                {member.phone}
              </a>
            ) : (
              "Chưa cập nhật"
            )}
          </Detail>
        </dl>
      </div>
      <div className="flex flex-col gap-1">
        <h2 className={sectionTitle}>Hồ sơ</h2>
        <dl className="divide-y divide-slate-200 dark:divide-slate-800">
          <Detail icon={FiGift} label="Ngày sinh">
            {birthDate ?? "Chưa cập nhật"}
          </Detail>
          <Detail icon={FiUser} label="Giới tính">
            {member.gender ? GENDER_LABELS[member.gender] : "Chưa cập nhật"}
          </Detail>
          <Detail icon={FiMapPin} label="Địa chỉ">
            {member.address ?? "Chưa cập nhật"}
          </Detail>
          {member.bio ? (
            <Detail icon={FiInfo} label="Giới thiệu">
              <span className="whitespace-pre-line">{member.bio}</span>
            </Detail>
          ) : null}
          {member.interests.length > 0 ? (
            <Detail icon={FiHeart} label="Sở thích">
              <span className="mt-1 flex flex-wrap gap-1.5">
                {member.interests.map((interest) => (
                  <span key={interest} className={tagChip}>
                    {interest}
                  </span>
                ))}
              </span>
            </Detail>
          ) : null}
        </dl>
      </div>
    </section>
  );
}
