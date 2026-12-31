import type { MetadataRoute } from "next"

import { siteOrigin } from "@/lib/site-url"

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin()
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/staff/",
        "/account",
        "/login",
        "/saved",
        "/contribute/",
        "/corrections",
        "/blood-donation/join",
        "/search",
      ],
    },
    ...(origin ? { sitemap: `${origin}/sitemap.xml` } : {}),
  }
}
