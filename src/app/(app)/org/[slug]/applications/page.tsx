import type { Metadata } from "next";
import { Suspense } from "react";
import { FiCalendar, FiCheck, FiX } from "react-icons/fi";
import {
  approveApplication,
  rejectApplication,
} from "@/app/_actions/organizations";
import Caption from "@/app/_components/Caption";
import { requireUser } from "@/lib/auth";
import { getApplications, getOrganization } from "@/lib/organizationApi";
import { formatDate, initials, pageOffset } from "@/lib/organizations";
import { managersTopic } from "@/lib/realtime";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import EmptyState from "../../../../_components/EmptyState";
import IconStat from "../../../../_components/IconStat";
import ActionButton from "../../../../_components/organizations/ActionButton";
import PageLinks from "../../../../_components/organizations/PageLinks";
import LiveRefresh from "../../../../_components/realtime/LiveRefresh";
import {
  captionButton,
  mutedText,
  panel,
  primaryButton,
  sectionTitle,
  splitList,
  splitRow,
} from "../../../../_components/ui";

export const metadata: Metadata = { title: "Yêu cầu tham gia | AmigoACT" };

// An application arrived, was withdrawn, or was decided by another manager.
const REVIEW_EVENTS = ["applications.changed"] as const;

async function ApplicationList({
  params,
  searchParams,
}: PageProps<"/org/[slug]/applications">) {
  const { slug } = await params;
  const offset = pageOffset((await searchParams).page);
  await requireUser(`/org/${slug}/applications`);
  const timeZone = await viewerTimeZone();
  const [organization, page] = await Promise.all([
    getOrganization(slug),
    getApplications(slug, offset),
  ]);
  if (!page || !organization) {
    return (
      <p className={mutedText}>
        Chỉ ban quản trị mới xem được các yêu cầu này.
      </p>
    );
  }
  if (page.items.length === 0 && offset === 0) {
    return (
      <>
        <LiveRefresh
          topic={managersTopic(organization.id)}
          types={REVIEW_EVENTS}
        />
        <EmptyState
          title="Không có yêu cầu nào"
          description="Yêu cầu tham gia mới sẽ hiện ở đây."
        />
      </>
    );
  }

  return (
    <section className={`${panel} flex flex-col gap-3 p-4 sm:p-6`}>
      <LiveRefresh
        topic={managersTopic(organization.id)}
        types={REVIEW_EVENTS}
      />
      <h2 className={sectionTitle}>Yêu cầu tham gia</h2>
      <ul className={splitList}>
        {page.items.map((application) => (
          <li
            key={application.user_id}
            className={`flex flex-wrap items-start gap-3 py-3 ${splitRow}`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-sm font-bold text-slate-700 dark:border-slate-800 dark:text-slate-300">
              {initials(application.full_name)}
            </div>
            <div className="min-w-0 flex-1 basis-48">
              <p className="truncate text-sm font-semibold">
                {application.full_name}
              </p>
              <IconStat icon={FiCalendar} label="Ngày gửi">
                {formatDate(application.submitted_at, timeZone)}
              </IconStat>
              {application.message ? (
                <p className="mt-1 text-sm break-words whitespace-pre-line text-slate-700 dark:text-slate-300">
                  {application.message}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-start gap-2">
              <ActionButton
                action={approveApplication.bind(
                  null,
                  slug,
                  application.user_id,
                )}
                label="Duyệt"
                className={primaryButton}
              >
                <FiCheck aria-hidden="true" />
                <span className="sm:hidden">Duyệt</span>
              </ActionButton>
              <ActionButton
                action={rejectApplication.bind(null, slug, application.user_id)}
                label="Từ chối"
                className={captionButton}
                confirmLabel="Từ chối?"
              >
                <FiX aria-hidden="true" />
                <Caption>Từ chối</Caption>
              </ActionButton>
            </div>
          </li>
        ))}
      </ul>
      <PageLinks
        path={`/org/${slug}/applications`}
        offset={offset}
        total={page.total}
      />
    </section>
  );
}

export default function ApplicationsPage(
  props: PageProps<"/org/[slug]/applications">,
) {
  return (
    <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
      <ApplicationList {...props} />
    </Suspense>
  );
}
