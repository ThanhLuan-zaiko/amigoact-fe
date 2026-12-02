// The vertical range a floating menu can use: the nearest scrolling parent (a dialog
// body, for one) or else the window. A menu that opens past it would be clipped.
export function clipBounds(element: HTMLElement): {
  top: number;
  bottom: number;
} {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY)) {
      const box = node.getBoundingClientRect();
      return {
        top: Math.max(0, box.top),
        bottom: Math.min(window.innerHeight, box.bottom),
      };
    }
  }
  return { top: 0, bottom: window.innerHeight };
}
