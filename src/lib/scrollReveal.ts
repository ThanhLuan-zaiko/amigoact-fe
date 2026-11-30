export type ScrollRevealState = {
  // The last offset already handled, so small scroll events can accumulate.
  lastY: number;
  visible: boolean;
  // Signed distance travelled in the current direction: positive is down,
  // negative is up. Changing direction starts the count again.
  travel: number;
};

export const SCROLL_REVEAL_THRESHOLD = 8;
export const SCROLL_REVEAL_TOP = 24;

export function initialScrollRevealState(): ScrollRevealState {
  return { lastY: 0, visible: true, travel: 0 };
}

// Directional auto-hide for the home feed controls. Scrolling down hides them,
// scrolling back up shows them, and they always return near the top. The small
// threshold keeps the control from flickering on tiny touch movements.
export function nextScrollRevealState(
  state: ScrollRevealState,
  offsetY: number,
): ScrollRevealState {
  const y = Math.max(0, offsetY);
  const delta = y - state.lastY;
  if (delta === 0) return state;
  if (y <= SCROLL_REVEAL_TOP) {
    return { lastY: y, visible: true, travel: 0 };
  }
  const sameDirection = Math.sign(state.travel) === Math.sign(delta);
  const travel = sameDirection ? state.travel + delta : delta;
  const visible =
    travel > SCROLL_REVEAL_THRESHOLD
      ? false
      : travel < -SCROLL_REVEAL_THRESHOLD
        ? true
        : state.visible;
  return { lastY: y, visible, travel };
}
