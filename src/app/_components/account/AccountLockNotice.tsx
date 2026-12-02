"use client";

import { useState } from "react";
import { FiLock } from "react-icons/fi";
import { endLockedSession } from "@/app/_actions/account";
import { type SuspensionNotice, suspensionNotice } from "@/lib/accountLock";
import { ME } from "@/lib/realtime";
import CountdownNotice from "../CountdownNotice";
import { useRealtimeEnd, useTopics } from "../realtime/hooks";

type Shown = SuspensionNotice & { at: number };

// Shown when the platform team locks the viewer's account: the reason stays on screen for
// a few seconds, then the app signs out. The backend has already ended every session and the
// page behind no longer works, so closing the dialog (the X or Escape) signs out at once.
export default function AccountLockNotice() {
  const [shown, setShown] = useState<Shown | null>(null);
  const endRealtime = useRealtimeEnd();

  useTopics([ME], ({ data }) => {
    const next = suspensionNotice(data);
    if (next && !shown) {
      // The notice comes first, so it shows even if closing the socket fails.
      setShown({ ...next, at: Date.now() });
      endRealtime();
    }
  });

  return (
    <CountdownNotice
      shownAt={shown?.at ?? null}
      icon={FiLock}
      tone="red"
      title="Tài khoản của bạn đã bị khóa"
      reason={shown?.reason ?? null}
      countdownLead="Bạn sẽ được đăng xuất sau"
      onFinish={() => {
        endLockedSession()
          .catch(() => undefined)
          .finally(() => window.location.assign("/login"));
      }}
    />
  );
}
