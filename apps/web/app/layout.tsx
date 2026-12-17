import "@arogdisha/design-tokens/globals.css"
import type { ReactNode } from "react"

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
