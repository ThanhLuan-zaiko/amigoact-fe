// Response headers for every page and route, set in next.config.ts.
//
// The policy does not restrict scripts or styles: Next.js streams inline scripts,
// and a nonce would force every page to render per request, which Cache
// Components avoids. It closes what does not need inline code instead:
// framing (clickjacking), <base> and <object> injection, and forms that post
// to other sites.

export type Header = { key: string; value: string };

export const CONTENT_SECURITY_POLICY = [
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

export function securityHeaders(production: boolean): Header[] {
  const headers: Header[] = [
    { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
    // For browsers that predate frame-ancestors.
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    // Reset and check-in links carry tokens; they never leave this site.
    { key: "Referrer-Policy", value: "same-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
  ];
  if (production) {
    // Browsers ignore it over plain HTTP, so local runs are not affected.
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=31536000",
    });
  }
  return headers;
}
