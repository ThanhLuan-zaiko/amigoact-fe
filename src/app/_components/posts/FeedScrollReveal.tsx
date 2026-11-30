"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  initialScrollRevealState,
  nextScrollRevealState,
  type ScrollRevealState,
} from "@/lib/scrollReveal";

// The home feed controls stay available without occupying the top all the
// time: reading down the feed hides them, and scrolling back up brings them
// back. They are server-rendered children inside this small client boundary,
// so the links still render before JavaScript runs.
export default function FeedScrollReveal({
  children,
}: {
  children: ReactNode;
}) {
  const [visible, setVisible] = useState(true);
  const stateRef = useRef<ScrollRevealState>(initialScrollRevealState());

  useEffect(() => {
    stateRef.current = {
      ...initialScrollRevealState(),
      lastY: window.scrollY,
    };
    let frame = 0;

    function update() {
      frame = 0;
      const next = nextScrollRevealState(stateRef.current, window.scrollY);
      if (next.visible !== stateRef.current.visible) {
        setVisible(next.visible);
      }
      stateRef.current = next;
    }

    function onScroll() {
      if (frame === 0) {
        frame = window.requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="pointer-events-none sticky top-16 z-[5] print:static">
      <div
        aria-hidden={!visible}
        inert={!visible}
        className={`bg-slate-50 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out dark:bg-slate-950 ${
          visible
            ? "pointer-events-auto translate-y-0"
            : "pointer-events-none -translate-y-full"
        }`}
      >
        <div className="flex flex-col gap-4">{children}</div>
      </div>
    </div>
  );
}
