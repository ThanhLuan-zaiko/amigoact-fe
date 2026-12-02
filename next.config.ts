import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/securityHeaders";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(process.env.NODE_ENV === "production"),
      },
    ];
  },
  // /explore became the home page's "Hoạt động" tab. Old links keep working;
  // their q, city and page values pass through to the new address.
  async redirects() {
    return [
      {
        source: "/explore",
        destination: "/?tab=activities",
        permanent: false,
      },
    ];
  },
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
    // A gallery video is at most 50 MB. The proxy buffers the body of /media/upload.
    proxyClientMaxBodySize: "55mb",
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
