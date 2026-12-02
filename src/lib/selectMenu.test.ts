import { describe, expect, test } from "bun:test";
import {
  groupHeading,
  openingIndex,
  opensUpward,
  stepIndex,
} from "./selectMenu";

const options = [
  { value: "a" },
  { value: "b", disabled: true },
  { value: "c" },
  { value: "d", disabled: true },
];

describe("stepIndex", () => {
  test("skips disabled options in both directions", () => {
    expect(stepIndex(options, 0, 1)).toBe(2);
    expect(stepIndex(options, 2, -1)).toBe(0);
  });

  test("stays put at the ends and when nothing enabled lies ahead", () => {
    expect(stepIndex(options, 0, -1)).toBe(0);
    expect(stepIndex(options, 2, 1)).toBe(2);
  });
});

describe("openingIndex", () => {
  test("opens on the chosen option", () => {
    expect(openingIndex(options, 2)).toBe(2);
  });

  test("falls back to the first enabled option", () => {
    expect(openingIndex(options, -1)).toBe(0);
    expect(openingIndex(options, 1)).toBe(0);
    expect(openingIndex([{ disabled: true }, {}], -1)).toBe(1);
    expect(openingIndex([], -1)).toBe(0);
  });
});

describe("groupHeading", () => {
  const grouped = [
    { group: "Của tôi" },
    { group: "Của tôi" },
    { group: "Đã tham gia" },
    {},
  ];

  test("prints a heading only where a group starts", () => {
    expect(groupHeading(grouped, 0)).toBe("Của tôi");
    expect(groupHeading(grouped, 1)).toBeNull();
    expect(groupHeading(grouped, 2)).toBe("Đã tham gia");
  });

  test("options without a group get no heading", () => {
    expect(groupHeading(grouped, 3)).toBeNull();
    expect(groupHeading(grouped, 9)).toBeNull();
  });
});

describe("opensUpward", () => {
  test("opens down when the menu fits below", () => {
    expect(opensUpward(300, 100, 240)).toBe(false);
  });

  test("opens up when it does not fit below and there is more room above", () => {
    expect(opensUpward(120, 400, 240)).toBe(true);
  });

  test("opens down when neither side fits but below is larger", () => {
    expect(opensUpward(200, 100, 240)).toBe(false);
  });
});
