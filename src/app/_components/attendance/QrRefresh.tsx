"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { type AttendanceSession, qrRefreshDelay } from "@/lib/attendance";

type QrRefreshProps = {
  sessions: Pick<AttendanceSession, "is_open" | "qr_rotates_at">[];
};

// Session QR tokens rotate every 30 seconds. This refreshes the page when the
// first one changes, so the code on the card, and in the presentation dialog,
// which stays open across the refresh, is always the current one.
export default function QrRefresh({ sessions }: QrRefreshProps) {
  const router = useRouter();
  const key = sessions
    .map((session) => `${session.is_open}:${session.qr_rotates_at}`)
    .join("|");

  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` stands for `sessions`, which is a new array on every render.
  useEffect(() => {
    const delay = qrRefreshDelay(sessions, Date.now());
    if (delay === null) {
      return;
    }
    const timer = setTimeout(() => router.refresh(), delay);
    return () => clearTimeout(timer);
  }, [key, router]);

  return null;
}
