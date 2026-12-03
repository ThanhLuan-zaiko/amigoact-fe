import { describe, expect, test } from "bun:test";
import { isProtected } from "./protectedPaths";

describe("member profiles need a login", () => {
  test("a member's profile is protected, the member list is not", () => {
    expect(isProtected("/org/nhom-xanh/members/u1")).toBe(true);
    expect(isProtected("/org/nhom-xanh/members")).toBe(false);
  });
});
