import type { ReactNode } from "react"

import { PublicFooter } from "@/components/shared/public-footer"
import { PublicNavbar } from "@/components/shared/public-navbar"

type MainLayoutProps = Readonly<{
  children: ReactNode
}>

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <PublicFooter />
    </div>
  )
}

