import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MANAGER_EVENTS, ORG_HOME_EVENTS } from "@/lib/liveEvents";
import { getOrganization } from "@/lib/organizationApi";
import { managersTopic, orgTopic } from "@/lib/realtime";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import OrgHeader from "../../../_components/OrgHeader";
import OrgHeaderFrame from "../../../_components/organizations/OrgHeaderFrame";
import LiveRefresh from "../../../_components/realtime/LiveRefresh";
import { mutedText } from "../../../_components/ui";

async function OrganizationHeader({
  params,
}: {
  params: LayoutProps<"/org/[slug]">["params"];
}) {
  const { slug } = await params;
  const [organization, timeZone] = await Promise.all([
    getOrganization(slug),
    viewerTimeZone(),
  ]);
  if (!organization) {
    notFound();
  }
  const { viewer } = organization;
  // Every page of the organization reloads when its profile, activities, or posts
  // change; managers also hear hours and certificates. See docs/realtime.md.
  return (
    <>
      {viewer.role ? (
        <LiveRefresh
          topic={orgTopic(organization.id)}
          types={ORG_HOME_EVENTS}
        />
      ) : null}
      {viewer.can_manage ? (
        <LiveRefresh
          topic={managersTopic(organization.id)}
          types={MANAGER_EVENTS}
        />
      ) : null}
      <OrgHeaderFrame
        slug={organization.slug}
        name={organization.name}
        logoUrl={organization.logo_url}
      >
        <OrgHeader organization={organization} timeZone={timeZone} />
      </OrgHeaderFrame>
    </>
  );
}

export default function OrganizationLayout({
  params,
  children,
}: LayoutProps<"/org/[slug]">) {
  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <OrganizationHeader params={params} />
      </Suspense>
      {children}
    </div>
  );
}
