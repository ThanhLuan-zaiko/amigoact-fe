"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { IconType } from "react-icons";
import { FiEyeOff, FiPauseCircle, FiUserMinus, FiUserX } from "react-icons/fi";
import {
  isOrgPage,
  type OrgModerationNotice as Notice,
  type OrgModerationKind,
  orgModerationExit,
  orgModerationNotice,
  replacesNotice,
} from "@/lib/orgModeration";
import { ME } from "@/lib/realtime";
import CountdownNotice from "../CountdownNotice";
import { useTopics } from "../realtime/hooks";

type Shown = Notice & { at: number; exit: string | null };

const COPY: Record<
  OrgModerationKind,
  { icon: IconType; title: (name: string) => string; lead: string }
> = {
  suspended: {
    icon: FiPauseCircle,
    title: (name) => `Tổ chức ${name} đã bị đình chỉ`,
    lead: "Bạn sẽ được đưa ra khỏi trang của tổ chức sau",
  },
  hidden: {
    icon: FiEyeOff,
    title: (name) => `Tổ chức ${name} đã bị ẩn khỏi danh mục công khai`,
    lead: "Hộp thoại sẽ tự đóng sau",
  },
  removed: {
    icon: FiUserX,
    title: (name) => `Bạn đã bị xóa khỏi tổ chức ${name}`,
    lead: "Bạn sẽ được đưa ra khỏi trang của tổ chức sau",
  },
  demoted: {
    icon: FiUserMinus,
    title: (name) => `Bạn không còn quyền quản trị tổ chức ${name}`,
    lead: "Bạn sẽ được đưa về trang chính của tổ chức sau",
  },
};

// Shown on an organization's pages when the viewer's place in it changes by someone else's
// decision: the organization is suspended or hidden, or the viewer is removed or loses their
// management role. The reason stays on screen for a few seconds, then the viewer goes where
// orgModerationExit says. Viewers elsewhere in the app are not interrupted.
export default function OrgModerationNotice() {
  const pathname = usePathname();
  const router = useRouter();
  const [shown, setShown] = useState<Shown | null>(null);

  useTopics([ME], ({ data }) => {
    const next = orgModerationNotice(data);
    if (
      next &&
      replacesNotice(shown?.kind ?? null, next.kind) &&
      isOrgPage(pathname, next.slug)
    ) {
      setShown({
        ...next,
        at: Date.now(),
        exit: orgModerationExit(next, pathname),
      });
    }
  });

  const copy = COPY[shown?.kind ?? "suspended"];
  return (
    <CountdownNotice
      shownAt={shown?.at ?? null}
      icon={copy.icon}
      tone="amber"
      title={copy.title(shown?.name ?? "")}
      reason={shown?.reason ?? null}
      countdownLead={copy.lead}
      onFinish={() => {
        const exit = shown?.exit ?? null;
        setShown(null);
        if (exit) {
          router.replace(exit);
        }
      }}
    />
  );
}
