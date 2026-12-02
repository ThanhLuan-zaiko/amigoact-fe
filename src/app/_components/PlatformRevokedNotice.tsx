"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { FiShieldOff } from "react-icons/fi";
import {
  isPlatformPage,
  type PlatformRevokedNotice as Notice,
  platformRevokedNotice,
} from "@/lib/platformRevoke";
import { ME } from "@/lib/realtime";
import CountdownNotice from "./CountdownNotice";
import { useTopics } from "./realtime/hooks";

type Shown = Notice & { at: number };

// Shown on the platform pages when the viewer loses their last platform role: the reason
// stays on screen for a few seconds, then they go home and the navigation reloads without
// the platform area. Viewers elsewhere in the app are not interrupted.
export default function PlatformRevokedNotice() {
  const pathname = usePathname();
  const router = useRouter();
  const [shown, setShown] = useState<Shown | null>(null);

  useTopics([ME], ({ data }) => {
    const next = platformRevokedNotice(data);
    if (next && !shown && isPlatformPage(pathname)) {
      setShown({ ...next, at: Date.now() });
    }
  });

  return (
    <CountdownNotice
      shownAt={shown?.at ?? null}
      icon={FiShieldOff}
      tone="amber"
      title="Bạn không còn quyền quản trị nền tảng"
      reason={shown?.reason ?? null}
      countdownLead="Bạn sẽ được đưa về trang chủ sau"
      onFinish={() => {
        setShown(null);
        router.replace("/");
        router.refresh();
      }}
    />
  );
}
