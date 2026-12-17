import "./globals.css"
import type { ReactNode } from "react"

export const metadata = {
  title: "Arogdisha Admin — Thakurgaon Moderation Workspace",
  description:
    "Administration, verification, and community moderation workspace for Arogdisha Thakurgaon.",
} as const

type RootLayoutProps = Readonly<{
  children: ReactNode
}>

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
