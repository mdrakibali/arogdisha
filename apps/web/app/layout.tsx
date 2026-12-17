import "./globals.css"
import type { ReactNode } from "react"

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
      <body>{children}</body>
    </html>
  )
}
