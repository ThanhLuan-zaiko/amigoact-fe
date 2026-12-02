import { describe, expect, test } from "bun:test";
import { CONTENT_SECURITY_POLICY, securityHeaders } from "./securityHeaders";

function headerValue(headers: { key: string; value: string }[], key: string) {
  return headers.find((header) => header.key === key)?.value;
}

describe("securityHeaders", () => {
  test("forbid framing in both the policy and the older header", () => {
    const headers = securityHeaders(false);

    expect(CONTENT_SECURITY_POLICY).toContain("frame-ancestors 'none'");
    expect(headerValue(headers, "X-Frame-Options")).toBe("DENY");
    expect(headerValue(headers, "X-Content-Type-Options")).toBe("nosniff");
    expect(headerValue(headers, "Referrer-Policy")).toBe("same-origin");
    expect(headerValue(headers, "Permissions-Policy")).toContain("camera=()");
  });

  test("leave scripts alone, because Next.js streams inline scripts", () => {
    expect(CONTENT_SECURITY_POLICY).not.toContain("script-src");
    expect(CONTENT_SECURITY_POLICY).not.toContain("default-src");
  });

  test("send HSTS only in production", () => {
    expect(
      headerValue(securityHeaders(false), "Strict-Transport-Security"),
    ).toBe(undefined);
    expect(
      headerValue(securityHeaders(true), "Strict-Transport-Security"),
    ).toBe("max-age=31536000");
  });
});
