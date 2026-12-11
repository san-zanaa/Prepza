import type { NextConfig } from "next"
import { getApiOrigin } from "./lib/api-origin.ts"

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=()",
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
            : []),
        ],
      },
    ]
  },
  async rewrites() {
    return ["/api/auth/:path*", "/api/v1/:path*", "/api/health"].map((source) => ({
      source,
      destination: getApiOrigin() + source,
    }))
  },
}

export default nextConfig
