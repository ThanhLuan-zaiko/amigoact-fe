import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FiCheckCircle, FiClock, FiList, FiLock } from "react-icons/fi";
import { closeSession } from "@/app/_actions/attendance";
import Caption from "@/app/_components/Caption";
import { formatDateTimeZoned } from "@/lib/activities";
import { getActivity } from "@/lib/activityApi";
import { activityHref } from "@/lib/activityRoutes";
import { type AttendanceSession, checkInUrl } from "@/lib/attendance";
import { getSessions } from "@/lib/attendanceApi";
import { requireUser } from "@/lib/auth";
import { viewerTimeZone } from "@/lib/viewerTimeZone";
import OpenSessionForm from "../../../../../../_components/attendance/OpenSessionForm";
import QrRefresh from "../../../../../../_components/attendance/QrRefresh";
import SessionQr from "../../../../../../_components/attendance/SessionQr";
import EmptyState from "../../../../../../_components/EmptyState";
import IconStat from "../../../../../../_components/IconStat";
import ActionButton from "../../../../../../_components/organizations/ActionButton";
import {
  captionButton,
  mutedText,
  panel,
} from "../../../../../../_components/ui";

export const metadata: Metadata = { title: "Điểm danh | AmigoACT" };

async function requestOrigin(): Promise<string> {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host") ?? "";
  const protocol = incoming.get("x-forwarded-proto") ?? "http";
  return `${protocol}://${host}`;
}

function SessionCard({
  slug,
  activityId,
  session,
  origin,
  timeZone,
}: {
  slug: string;
  activityId: string;
  session: AttendanceSession;
  origin: string;
  timeZone: string;
}) {
  return (
    <li className={`${panel} flex flex-wrap items-start gap-4 p-4`}>
      {session.is_open && session.qr_token ? (
        <SessionQr
          url={checkInUrl(process.env.APP_URL, origin, session.qr_token)}
          manualCode={session.manual_code}
          title={session.shift_title}
          closesAt={
            session.closes_at
              ? formatDateTimeZoned(session.closes_at, timeZone)
              : null
          }
        />
      ) : null}
      <div className="flex min-w-0 flex-1 basis-48 flex-col gap-2">
        {session.shift_title ? (
          <p className="font-semibold">{session.shift_title}</p>
        ) : null}
        {session.manual_code ? (
          <p className="font-mono text-3xl font-extrabold tracking-widest">
            <span className="sr-only">Mã nhập tay: </span>
            {session.manual_code}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <IconStat icon={FiClock} label="Đóng lúc">
            {formatDateTimeZoned(session.closes_at, timeZone)}
          </IconStat>
          <IconStat icon={FiCheckCircle} label="Đã điểm danh">
            {session.checked_in_count}
          </IconStat>
          {session.pending_count > 0 ? (
            <IconStat icon={FiList} label="Mã nhập tay chờ xác nhận">
              {session.pending_count}
            </IconStat>
          ) : null}
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <Link
            href={activityHref(slug, activityId, `/attendance/${session.id}`)}
            aria-label="Danh sách điểm danh"
            title="Danh sách điểm danh"
            className={captionButton}
          >
            <FiList aria-hidden="true" />
            <Caption>Danh sách</Caption>
          </Link>
          {session.is_open ? (
            <ActionButton
              action={closeSession.bind(null, session.id)}
              label="Đóng phiên"
              className={captionButton}
              confirmLabel="Đóng phiên này?"
            >
              <FiLock aria-hidden="true" />
              <Caption>Đóng phiên</Caption>
            </ActionButton>
          ) : null}
        </div>
      </div>
    </li>
  );
}

async function AttendanceContent({
  params,
}: {
  params: PageProps<"/org/[slug]/activities/[id]/attendance">["params"];
}) {
  const { slug, id } = await params;
  await requireUser(activityHref(slug, id, "/attendance"));
  const [activity, sessions] = await Promise.all([
    getActivity(id),
    getSessions(id),
  ]);
  if (!activity || activity.organization_slug !== slug) {
    notFound();
  }
  if (!sessions) {
    return <p className={mutedText}>Chỉ ban quản trị mới xem được.</p>;
  }
  const origin = await requestOrigin();
  const timeZone = await viewerTimeZone();

  return (
    <>
      <h1 className="min-w-0 truncate text-2xl font-extrabold tracking-tight">
        {activity.title}
      </h1>
      {/* Opening a session on the left, the sessions already open on the right, on wide screens. */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-40 xl:max-h-[calc(100dvh-11rem)] xl:overflow-y-auto">
          {activity.status === "published" ? (
            <OpenSessionForm activityId={id} shifts={activity.shifts} />
          ) : null}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <QrRefresh sessions={sessions} />
          {sessions.length === 0 ? (
            <EmptyState
              title="Chưa có phiên điểm danh"
              description="Mở phiên để có mã QR và mã nhập tay."
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {sessions.map((session) => (
                <SessionCard
                  key={session.id}
                  slug={slug}
                  activityId={id}
                  session={session}
                  timeZone={timeZone}
                  origin={origin}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

export default function AttendancePage({
  params,
}: PageProps<"/org/[slug]/activities/[id]/attendance">) {
  return (
    <div className="flex w-full flex-col gap-4">
      <Suspense fallback={<p className={mutedText}>Đang tải…</p>}>
        <AttendanceContent params={params} />
      </Suspense>
    </div>
  );
}
