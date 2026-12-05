import type { NextConfig } from "next"
import { getApiOrigin } from "./lib/api-origin.ts"

const nextConfig: NextConfig = {
  async rewrites() {
    return ["/api/auth/:path*", "/api/v1/:path*", "/api/health"].map((source) => ({
      source,
      destination: getApiOrigin() + source,
    }))
  },
}

export default nextConfig
