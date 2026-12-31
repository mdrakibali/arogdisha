import type { Metadata } from "next"

import { parseApiOrigin } from "@/lib/api-configuration"

function siteOrigin(): string | null {
  const value = process.env.NEXT_PUBLIC_WEB_URL
  if (!value) return null
  const { origin, protocol } = parseApiOrigin(value)
  return protocol === "https:" ? origin : null
}

export const SITE_NAME = "আরোগদিশা"
export const DEFAULT_TITLE = "আরোগদিশা — সঠিক তথ্য, সুস্থতার পথে।"
export const DEFAULT_DESCRIPTION =
  "ঠাকুরগাঁও জেলার হাসপাতাল, ডাক্তার, ডায়াগনস্টিক টেস্টের দাম, ব্লাড ব্যাংক, ফার্মেসি ও অ্যাম্বুলেন্সের নাগরিক তথ্য প্ল্যাটফর্ম।"
export const DEFAULT_OG_IMAGE =
  "/images/places/thakurgaon-sadar-hospital-gate.webp"
export const DEFAULT_OG_IMAGE_SIZE = { width: 960, height: 595 } as const

export const NOINDEX_ROBOTS: Metadata["robots"] = {
  index: false,
  follow: false,
}

export function absoluteUrl(path: string): string | undefined {
  const origin = siteOrigin()
  if (!origin) return undefined
  if (!path || path === "/") return origin
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`
}

export function canonicalAlternates(path: string): Metadata["alternates"] {
  const canonical = absoluteUrl(path)
  return canonical ? { canonical } : undefined
}

export function publicPageMetadata({
  title,
  description,
  path,
  ogImage = DEFAULT_OG_IMAGE,
}: {
  readonly title: string
  readonly description: string
  readonly path: string
  readonly ogImage?: string
}): Metadata {
  const url = absoluteUrl(path)
  const imageUrl = absoluteUrl(ogImage) ?? ogImage
  return {
    title,
    description,
    alternates: canonicalAlternates(path),
    openGraph: {
      type: "website",
      locale: "bn_BD",
      siteName: SITE_NAME,
      title,
      description,
      ...(url ? { url } : {}),
      images: [
        {
          url: imageUrl,
          ...(ogImage === DEFAULT_OG_IMAGE ? DEFAULT_OG_IMAGE_SIZE : {}),
          alt: SITE_NAME,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  }
}

export function breadcrumbJsonLd(
  items: ReadonlyArray<{ readonly name: string; readonly path: string }>,
): Record<string, unknown> | null {
  const itemListElement = items.flatMap((item, index) => {
    const url = absoluteUrl(item.path)
    return url
      ? [{ "@type": "ListItem", position: index + 1, name: item.name, item: url }]
      : []
  })
  return itemListElement.length
    ? { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement }
    : null
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  // Prevent closing </script> breakout from untrusted database text.
  return JSON.stringify(data).replaceAll("<", "\\u003c")
}
