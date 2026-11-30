import { describe, expect, test } from "bun:test";
import {
  initialScrollRevealState,
  nextScrollRevealState,
  SCROLL_REVEAL_THRESHOLD,
} from "./scrollReveal";

function scrollMany(offsets: number[], state = initialScrollRevealState()) {
  return offsets.reduce(
    (current, offset) => nextScrollRevealState(current, offset),
    state,
  );
}

function anchoredAt(y: number) {
  return { lastY: y, visible: true, travel: 0 };
}

describe("nextScrollRevealState", () => {
  test("hides after scrolling down past the threshold", () => {
    const state = scrollMany(
      [30 + SCROLL_REVEAL_THRESHOLD + 1],
      anchoredAt(30),
    );
    expect(state.visible).toBe(false);
  });

  test("accumulates small downward scroll events", () => {
    const state = scrollMany([32, 34, 36, 38, 40], anchoredAt(30));
    expect(state.visible).toBe(false);
  });

  test("stays visible during small downward movements", () => {
    const state = scrollMany([34], anchoredAt(30));
    expect(state.visible).toBe(true);
  });

  test("shows again after scrolling back up past the threshold", () => {
    const hidden = scrollMany([60], anchoredAt(30));
    const state = scrollMany([54, 48, 42], hidden);
    expect(state.visible).toBe(true);
  });

  test("accumulates small upward scroll events after the direction changes", () => {
    const hidden = scrollMany([50], anchoredAt(30));
    const state = scrollMany([48, 46, 44, 42, 40], hidden);
    expect(state.visible).toBe(true);
  });

  test("does not flicker when tiny movements alternate", () => {
    const state = scrollMany([34, 31, 35, 32, 36], anchoredAt(30));
    expect(state.visible).toBe(true);
  });

  test("always shows near the top", () => {
    const hidden = scrollMany([60], anchoredAt(40));
    const state = nextScrollRevealState(hidden, 12);
    expect(state.visible).toBe(true);
    expect(state.travel).toBe(0);
  });

  test("clamps a negative offset and stays visible", () => {
    const state = nextScrollRevealState(initialScrollRevealState(), -20);
    expect(state.lastY).toBe(0);
    expect(state.visible).toBe(true);
  });
});
