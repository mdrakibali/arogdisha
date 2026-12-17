import "./globals.css"
import type { ReactNode } from "react"

import { PublicFooter } from "@/components/shared/public-footer"
import { PublicNavbar } from "@/components/shared/public-navbar"

export const metadata = {
  title: "আরোগদিশা — সঠিক তথ্য, সুস্থতার পথে।",
  description:
    "ঠাকুরগাঁও জেলার হাসপাতাল, ডাক্তার, ডায়াগনস্টিক পরীক্ষার মূল্য, ব্লাড ব্যাংক, ফার্মেসি ও অ্যাম্বুলেন্সের নাগরিক তথ্য প্ল্যাটফর্ম।",
} as const

type RootLayoutProps = Readonly<{
  children: ReactNode
}>

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="bn">
      <body>
        <a
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-3 focus:text-foreground focus:ring-3 focus:ring-action"
          href="#main-content"
        >
          মূল কনটেন্টে যান
        </a>
        <PublicNavbar />
        <main id="main-content" className="min-h-screen">
          {children}
        </main>
        <PublicFooter />
      </body>
    </html>
  )
}
