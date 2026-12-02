import { describe, expect, test } from "bun:test";
import { lastForwardedFor } from "./forwardedFor";

describe("lastForwardedFor", () => {
  test("keeps only the entry our proxy appended", () => {
    expect(lastForwardedFor("6.6.6.6, 203.0.113.7")).toBe("203.0.113.7");
    expect(lastForwardedFor("203.0.113.7")).toBe("203.0.113.7");
    expect(lastForwardedFor("1.1.1.1,2001:db8::1")).toBe("2001:db8::1");
  });

  test.each([
    null,
    "",
    " , ",
    "203.0.113.7, evil",
    "203.0.113.7, 1.2.3.4 extra",
    `1.1.1.1, ${"1".repeat(65)}`,
  ])("drops %p", (header) => {
    expect(lastForwardedFor(header)).toBeNull();
  });
});
