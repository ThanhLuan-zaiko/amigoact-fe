import type { Metadata } from "next";
import { Suspense } from "react";
import { FiLock } from "react-icons/fi";
import { requireUser } from "@/lib/auth";
import { canReadMemberProfiles } from "@/lib/memberProfile";
import { getMember, getOrganization } from "@/lib/organizationApi";
import { orgBase } from "@/lib/orgRoutes";
import { orgTopic } from "@/lib/realtime";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import EmptyState from "../../../../../_components/EmptyState";
import MemberHistory from "../../../../../_components/organizations/MemberHistory";
import MemberProfilePanel from "../../../../../_components/organizations/MemberProfilePanel";
import LiveRefresh from "../../../../../_components/realtime/LiveRefresh";
import { mutedText, stickySide } from "../../../../../_components/ui";

export const metadata: Metadata = { title: "Thành viên | AmigoACT" };

// Someone left, was removed, or changed role.
const MEMBER_EVENTS = ["members.changed", "roles.changed"] as const;

async function MemberDetail({
  params,
}: PageProps<"/org/[slug]/members/[userId]">) {
  const { slug, userId } = await params;
  await requireUser(`/org/${slug}/members/${userId}`);
  const timeZone = await viewerTimeZone();
  const organization = await getOrganization(slug);
  if (!organization) {
    return null;
  }
  const base = orgBase(slug, organization.viewer.role === "owner");
  const allowed = canReadMemberProfiles(organization.viewer);
  const member = allowed ? await getMember(slug, userId) : null;
  return (
    <div className="flex flex-col gap-4">
      <LiveRefresh topic={orgTopic(organization.id)} types={MEMBER_EVENTS} />
      {member ? (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className={`flex flex-col gap-4 xl:order-2 ${stickySide}`}>
            <MemberProfilePanel member={member} timeZone={timeZone} />
          </div>
          <div className="xl:order-1">
            <MemberHistory
              history={member.history}
              total={member.history_total}
              activityBase={`${base}/activities`}
              timeZone={timeZone}
            />
          </div>
        </div>
      ) : (
        <EmptyState
          title={allowed ? "Không tìm thấy thành viên" : "Không có quyền xem"}
          description={
            allowed
              ? "Người này không còn là thành viên của tổ chức."
              : "Chỉ người quản lý thành viên mới xem được hồ sơ này."
          }
          icon={FiLock}
          tone="indigo"
        />
      )}
    </div>
  );
}

// A member's contact details, profile and work in this organization, for the
// people who manage members.
export default function MemberPage(
  props: PageProps<"/org/[slug]/members/[userId]">,
) {
  return (
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <MemberDetail {...props} />
    </Suspense>
  );
}
