import "./globals.css"
import type { Metadata, Viewport } from "next"
import Link from "next/link"
import type { ReactNode } from "react"

import { VisitorCounter } from "@/components/shared/visitor-counter"

export const viewport: Viewport = { themeColor: "#064e3b" }

export const metadata: Metadata = {
  title: "আরোগদিশা — সঠিক তথ্য, সুস্থতার পথে।",
  description:
    "ঠাকুরগাঁও জেলার হাসপাতাল, ডাক্তার, ডায়াগনস্টিক টেস্টের দাম, ব্লাড ব্যাংক, ফার্মেসি ও অ্যাম্বুলেন্সের নাগরিক তথ্য প্ল্যাটফর্ম।",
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
        <VisitorCounter />
      </body>
    </html>
  )
}
