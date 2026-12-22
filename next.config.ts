import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // Add each real cover host here (never "**").
  images: { remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }] },
  async headers() {
    return [{
      source: "/(.*)",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        // Conservative CSP subset; script-src is intentionally not set (needs nonce work + testing).
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
      ],
    }];
  },
};
export default config;
