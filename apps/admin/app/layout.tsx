import "./globals.css"
import type { ReactNode } from "react"

import { AdminShell } from "@/components/shared/admin-shell"

export const metadata = {
  title: "আরোগদিশা অ্যাডমিন — ঠাকুরগাঁও তথ্য যাচাই ও মডারেশন",
  description:
    "আরোগদিশা ঠাকুরগাঁও স্বাস্থ্যসেবা ডিরেক্টরি পরিচালনা, তথ্য যাচাই ও কমিউনিটি মডারেশন প্যানেল।",
} as const

type RootLayoutProps = Readonly<{
  children: ReactNode
}>

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="bn">
      <body>
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  )
}
