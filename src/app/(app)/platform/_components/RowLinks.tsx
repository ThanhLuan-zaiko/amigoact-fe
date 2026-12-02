"use client";

import { useEffect } from "react";

// A click anywhere on a table row marked data-row-link opens the row's first link, so
// the whole row is the target and not only the name. Links, buttons and the checkbox
// cell keep their own click. A press that moved is a text selection, not a click.
export default function RowLinks() {
  useEffect(() => {
    let pressed = { x: 0, y: 0 };
    const press = (event: PointerEvent) => {
      pressed = { x: event.clientX, y: event.clientY };
    };
    const open = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const row = target.closest("tr[data-row-link]");
      if (!row || target.closest("a, button, input, label, select, summary")) {
        return;
      }
      if (
        Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 5
      ) {
        return;
      }
      row.querySelector("a")?.click();
    };
    document.addEventListener("pointerdown", press);
    document.addEventListener("click", open);
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("click", open);
    };
  }, []);
  return null;
}
