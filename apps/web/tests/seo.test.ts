import { afterEach, describe, expect, it } from "vitest"

import {
  DEFAULT_OG_IMAGE_SIZE,
  breadcrumbJsonLd,
  publicPageMetadata,
  serializeJsonLd,
} from "@/lib/seo"

const originalWebUrl = process.env.NEXT_PUBLIC_WEB_URL

afterEach(() => {
  if (originalWebUrl === undefined) delete process.env.NEXT_PUBLIC_WEB_URL
  else process.env.NEXT_PUBLIC_WEB_URL = originalWebUrl
})

describe("seo helpers", () => {
  it("escapes < so untrusted text cannot close the script tag", () => {
    const out = serializeJsonLd({
      "@type": "Physician",
      name: "Dr. A </script><script>alert(1)</script>",
    })
    expect(out).not.toContain("</script>")
    expect(out).toContain("\\u003c/script>")
  })

  it("emits canonical, OG dimensions, and twitter metadata for HTTPS origins", () => {
    process.env.NEXT_PUBLIC_WEB_URL = "https://arogdisha.app"
    const meta = publicPageMetadata({
      title: "ডাক্তার খুঁজুন | আরোগদিশা",
      description: "ঠাকুরগাঁওয়ের ডাক্তারদের তালিকা।",
      path: "/doctors",
    })
    expect(meta.alternates).toEqual({
      canonical: "https://arogdisha.app/doctors",
    })
    expect(meta.openGraph?.url).toBe("https://arogdisha.app/doctors")
    expect(meta.openGraph?.images).toEqual([
      {
        url: "https://arogdisha.app/images/places/thakurgaon-sadar-hospital-gate.webp",
        ...DEFAULT_OG_IMAGE_SIZE,
        alt: "আরোগদিশা",
      },
    ])
  })

  it("builds sequential BreadcrumbList JSON-LD items when HTTPS origin is set", () => {
    process.env.NEXT_PUBLIC_WEB_URL = "https://arogdisha.app"
    const data = breadcrumbJsonLd([
      { name: "হোম", path: "/" },
      { name: "ডাক্তার", path: "/doctors" },
    ])
    expect(data).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "হোম",
          item: "https://arogdisha.app",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "ডাক্তার",
          item: "https://arogdisha.app/doctors",
        },
      ],
    })
  })
})
