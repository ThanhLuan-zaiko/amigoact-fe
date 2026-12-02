import type { Metadata } from "next";
import { Suspense } from "react";
import { FiUser, FiUsers } from "react-icons/fi";
import { getCurrentUser } from "@/lib/auth";
import { getPublicProfile } from "@/lib/profileApi";
import { toPublicProfile } from "@/lib/profiles";
import EmptyState from "../../../_components/EmptyState";
import {
  HiddenProfileNotice,
  ProfileEmail,
  ProfileIdentity,
  ProfileInterests,
  ProfileOrganizations,
  ProfileStatsRow,
} from "../../../_components/profiles/ProfilePanels";
import ReportButton from "../../../_components/ReportButton";
import {
  mutedText,
  panel,
  sectionTitle,
  stickySide,
} from "../../../_components/ui";

export const metadata: Metadata = {
  title: "Hồ sơ tình nguyện viên | AmigoACT",
};

async function ProfileContent({
  params,
}: {
  params: PageProps<"/users/[id]">["params"];
}) {
  const { id } = await params;
  const [data, viewer] = await Promise.all([
    getPublicProfile(id),
    getCurrentUser(),
  ]);
  if (!data) {
    return (
      <EmptyState
        title="Không tìm thấy người dùng"
        description="Tài khoản này không tồn tại hoặc đã ngừng hoạt động."
        icon={FiUser}
        tone="rose"
      />
    );
  }
  const profile = toPublicProfile(data);
  return (
    <>
      <section className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
        <ProfileIdentity profile={profile} size="lg" />
        {profile.detailsVisible ? <ProfileStatsRow profile={profile} /> : null}
        {profile.detailsVisible ? <ProfileEmail profile={profile} /> : null}
        {/* Signed-in people may report a public profile that is not their own. */}
        {viewer && viewer.id !== id && profile.detailsVisible ? (
          <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
            <ReportButton targetType="user" targetId={id} />
          </div>
        ) : null}
      </section>
      {profile.detailsVisible ? (
        <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-4 xl:col-start-1 xl:row-start-1">
            {profile.bio ? (
              <section className={`${panel} flex flex-col gap-2 p-4 sm:p-6`}>
                <h2 className={sectionTitle}>Giới thiệu</h2>
                <p className="text-[15px] leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-300">
                  {profile.bio}
                </p>
              </section>
            ) : null}
            <section className={`${panel} flex flex-col gap-2 p-4 sm:p-6`}>
              <h2 className={`${sectionTitle} flex items-center gap-2`}>
                <FiUsers aria-hidden="true" />
                Tổ chức đang tham gia
              </h2>
              <ProfileOrganizations profile={profile} />
            </section>
          </div>
          {profile.interests.length > 0 ? (
            <aside
              className={`${panel} ${stickySide} flex flex-col gap-2 p-4 sm:p-6 xl:col-start-2 xl:row-start-1`}
            >
              <h2 className={sectionTitle}>Sở thích &amp; kỹ năng</h2>
              <ProfileInterests profile={profile} />
            </aside>
          ) : null}
        </div>
      ) : (
        <HiddenProfileNotice />
      )}
    </>
  );
}

export default function UserProfilePage(props: PageProps<"/users/[id]">) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <ProfileContent params={props.params} />
      </Suspense>
    </div>
  );
}
