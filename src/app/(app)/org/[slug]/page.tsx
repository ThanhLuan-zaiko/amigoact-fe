import { Suspense } from "react";
import {
  FiCalendar,
  FiGlobe,
  FiMail,
  FiMapPin,
  FiPhone,
  FiUser,
} from "react-icons/fi";
import { getAccessToken } from "@/lib/auth";
import { getGallery, getOrganization } from "@/lib/organizationApi";
import { formatDate } from "@/lib/organizations";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import IconStat from "../../../_components/IconStat";
import OrganizationGallery from "../../../_components/organizations/OrganizationGallery";
import {
  PinnedPosts,
  RecentActivities,
} from "../../../_components/organizations/OrgHighlights";
import ReportButton from "../../../_components/ReportButton";
import { mutedText, panel } from "../../../_components/ui";

const linkClass =
  "font-semibold text-teal-700 hover:underline dark:text-teal-400";

async function OrganizationAbout({
  params,
}: {
  params: PageProps<"/org/[slug]">["params"];
}) {
  const { slug } = await params;
  const organization = await getOrganization(slug);
  const [timeZone, token] = await Promise.all([
    viewerTimeZone(),
    getAccessToken(),
  ]);
  const signedIn = Boolean(token);
  // The layout already shows the not-found page for an unknown organization.
  if (!organization) {
    return null;
  }
  const location = [organization.address, organization.city]
    .filter(Boolean)
    .join(", ");

  return (
    <section className={`${panel} flex flex-col gap-4 p-4 sm:p-6`}>
      {organization.description ? (
        <p className="text-[15px] leading-relaxed break-words whitespace-pre-line text-slate-700 dark:text-slate-300">
          {organization.description}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <IconStat icon={FiUser} label="Chủ sở hữu">
          {organization.owner_name}
        </IconStat>
        <IconStat icon={FiCalendar} label="Ngày tạo">
          {formatDate(organization.created_at, timeZone)}
        </IconStat>
        {organization.email ? (
          <IconStat icon={FiMail} label="Email">
            <a href={`mailto:${organization.email}`} className={linkClass}>
              {organization.email}
            </a>
          </IconStat>
        ) : null}
        {organization.phone ? (
          <IconStat icon={FiPhone} label="Điện thoại">
            <a href={`tel:${organization.phone}`} className={linkClass}>
              {organization.phone}
            </a>
          </IconStat>
        ) : null}
        {/* The backend accepts only http and https here, so this link is safe. */}
        {organization.website ? (
          <IconStat icon={FiGlobe} label="Website">
            <a
              href={organization.website}
              rel="noopener noreferrer"
              className={linkClass}
            >
              {organization.website}
            </a>
          </IconStat>
        ) : null}
        {location ? (
          <IconStat icon={FiMapPin} label="Địa chỉ">
            {location}
          </IconStat>
        ) : null}
      </div>
      {/* Signed-in people who do not own it may report the organization. */}
      {signedIn && organization.viewer.role !== "owner" ? (
        <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
          <ReportButton targetType="organization" targetId={organization.id} />
        </div>
      ) : null}
    </section>
  );
}

async function GallerySection({
  params,
}: {
  params: PageProps<"/org/[slug]">["params"];
}) {
  const { slug } = await params;
  return <OrganizationGallery items={await getGallery(slug)} />;
}

async function Highlights({
  params,
  part,
}: {
  params: PageProps<"/org/[slug]">["params"];
  part: "posts" | "activities";
}) {
  const { slug } = await params;
  return part === "posts" ? (
    <PinnedPosts slug={slug} />
  ) : (
    <RecentActivities slug={slug} />
  );
}

const loading = <p className={mutedText}>Đang tải…</p>;

export default function OrganizationPage({ params }: PageProps<"/org/[slug]">) {
  // Main column: about and the posts. Side column: activities and the gallery.
  // Phones and tablets stack them in this order.
  return (
    <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <Suspense fallback={loading}>
          <OrganizationAbout params={params} />
        </Suspense>
        <Suspense fallback={loading}>
          <Highlights params={params} part="posts" />
        </Suspense>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <Suspense fallback={loading}>
          <Highlights params={params} part="activities" />
        </Suspense>
        <Suspense fallback={loading}>
          <GallerySection params={params} />
        </Suspense>
      </div>
    </div>
  );
}
