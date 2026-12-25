import type { MetadataRoute } from "next"

import { siteOrigin } from "@/lib/site-url"

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin()
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/account", "/login", "/saved", "/contribute/"],
    },
    ...(origin ? { sitemap: `${origin}/sitemap.xml` } : {}),
  }
}
