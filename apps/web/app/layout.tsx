import "./globals.css"
import type { Metadata, Viewport } from "next"
import Link from "next/link"
import type { ReactNode } from "react"

import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  SITE_NAME,
} from "@/lib/seo"
import { siteOrigin } from "@/lib/site-url"

export const viewport: Viewport = { themeColor: "#064e3b" }

export function generateMetadata(): Metadata {
  const origin = siteOrigin()
  return {
    ...(origin ? { metadataBase: new URL(origin) } : {}),
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    openGraph: {
      type: "website",
      locale: "bn_BD",
      siteName: SITE_NAME,
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      images: [{ url: DEFAULT_OG_IMAGE, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      images: [DEFAULT_OG_IMAGE],
    },
  }
}

type RootLayoutProps = Readonly<{
  children: ReactNode
}>

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="bn">
      <body>
        <Link
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-3 focus:text-foreground focus:ring-3 focus:ring-action"
          href="#main-content"
        >
          মূল কনটেন্টে যান
        </Link>
        {children}
      </body>
    </html>
  )
}
