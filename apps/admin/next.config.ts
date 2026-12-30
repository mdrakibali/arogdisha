import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: {
    // Forms carry photos. The default of 1 MB refused them without a message.
    serverActions: { bodySizeLimit: "6mb" },
  },
}

export default nextConfig
