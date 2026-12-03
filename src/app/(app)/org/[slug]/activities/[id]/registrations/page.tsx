import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FiCalendar, FiCheck, FiDownload, FiX } from "react-icons/fi";
import {
  approveRegistration,
  rejectRegistration,
} from "@/app/_actions/activities";
import Caption from "@/app/_components/Caption";
import {
  formatDateTime,
  REGISTRATION_STATUS_LABELS,
  type RegistrationStatus,
} from "@/lib/activities";
import { getActivity, getActivityRegistrations } from "@/lib/activityApi";
import { activityHref } from "@/lib/activityRoutes";
import { requireUser } from "@/lib/auth";
import { initials, pageOffset } from "@/lib/organizations";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import RegistrationBadge from "../../../../../../_components/activities/RegistrationBadge";
import EmptyState from "../../../../../../_components/EmptyState";
import IconStat from "../../../../../../_components/IconStat";
import ActionButton from "../../../../../../_components/organizations/ActionButton";
import PageLinks from "../../../../../../_components/organizations/PageLinks";
import {
  captionButton,
  mutedText,
  neutralButton,
  panel,
  primaryButton,
  segmentActive,
  segmentIdle,
  segmentItem,
  segmentList,
} from "../../../../../../_components/ui";

export const metadata: Metadata = { title: "Người đăng ký | AmigoACT" };

const FILTERS = Object.keys(REGISTRATION_STATUS_LABELS) as RegistrationStatus[];
const ACTIVE = ["pending", "approved", "waitlisted"];

async function RegistrationList({
  params,
  searchParams,
}: PageProps<"/org/[slug]/activities/[id]/registrations">) {
  const { slug, id } = await params;
  const query = await searchParams;
  const status =
    typeof query.status === "string" &&
    FILTERS.includes(query.status as RegistrationStatus)
      ? query.status
      : "";
  const offset = pageOffset(query.page);
  await requireUser(activityHref(slug, id, "/registrations"));
  const [activity, page] = await Promise.all([
    getActivity(id),
    getActivityRegistrations(id, status, offset),
  ]);
  const timeZone = await viewerTimeZone();
  if (!activity || activity.organization_slug !== slug) {
    notFound();
  }
  if (!page) {
    return <p className={mutedText}>Chỉ ban quản trị mới xem được.</p>;
  }
  const base = activityHref(slug, id, "/registrations");

  // The status filter stays on the left as a list on wide screens, and the registrations sit on the right.
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-2 xl:sticky xl:top-40">
        <nav
          aria-label="Lọc theo trạng thái"
          className={`${segmentList} xl:flex-col`}
        >
          <Link
            href={base}
            aria-current={status === "" ? "page" : undefined}
            className={`${segmentItem} ${status === "" ? segmentActive : segmentIdle}`}
          >
            Tất cả
          </Link>
          {FILTERS.map((filter) => (
            <Link
              key={filter}
              href={`${base}?status=${filter}`}
              aria-current={status === filter ? "page" : undefined}
              className={`${segmentItem} ${status === filter ? segmentActive : segmentIdle}`}
            >
              {REGISTRATION_STATUS_LABELS[filter]}
            </Link>
          ))}
        </nav>
        <a
          href={`${base}/export`}
          className={`${neutralButton} self-start xl:self-stretch`}
          title="Tải mọi người đăng ký, điểm danh, giờ và chứng nhận (CSV)"
          download
        >
          <FiDownload aria-hidden="true" /> CSV
        </a>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        {page.items.length === 0 ? (
          <EmptyState
            title="Chưa có ai"
            description="Người đăng ký sẽ hiện ở đây."
          />
        ) : (
          <ul
            className={`${panel} flex flex-col divide-y divide-slate-200 px-4 dark:divide-slate-800`}
          >
            {page.items.map((registration) => (
              <li
                key={registration.id}
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-sm font-bold text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  {initials(registration.full_name)}
                </div>
                <div className="flex min-w-0 flex-1 basis-40 flex-col gap-1">
                  <p className="truncate text-sm font-semibold">
                    {registration.full_name}
                  </p>
                  <IconStat icon={FiCalendar} label="Ngày đăng ký">
                    {formatDateTime(registration.registered_at, timeZone)}
                    {registration.shift_title
                      ? ` · ${registration.shift_title}`
                      : ""}
                  </IconStat>
                  {registration.note ? (
                    <p className="text-sm break-words whitespace-pre-line text-slate-700 dark:text-slate-300">
                      {registration.note}
                    </p>
                  ) : null}
                </div>
                <RegistrationBadge status={registration.status} />
                {registration.status === "pending" ? (
                  <ActionButton
                    action={approveRegistration.bind(null, registration.id)}
                    label="Duyệt"
                    className={primaryButton}
                  >
                    <FiCheck aria-hidden="true" />
                    <span className="sm:hidden">Duyệt</span>
                  </ActionButton>
                ) : null}
                {ACTIVE.includes(registration.status) ? (
                  <ActionButton
                    action={rejectRegistration.bind(null, registration.id)}
                    label="Từ chối"
                    className={captionButton}
                    confirmLabel="Từ chối?"
                  >
                    <FiX aria-hidden="true" />
                    <Caption>Từ chối</Caption>
                  </ActionButton>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        <PageLinks
          path={status ? `${base}?status=${status}` : base}
          offset={offset}
          total={page.total}
        />
      </div>
    </div>
  );
}

export default function RegistrationsPage(
  props: PageProps<"/org/[slug]/activities/[id]/registrations">,
) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Người đăng ký</h1>
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <RegistrationList {...props} />
      </Suspense>
    </div>
  );
}
