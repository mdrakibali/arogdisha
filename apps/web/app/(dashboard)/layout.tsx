import type { ReactNode } from "react"
import Link from "next/link"

import { BrandLogo } from "@/components/shared/brand-logo"
import { Button } from "@arogdisha/ui/components/ui/button"

type DashboardLayoutProps = Readonly<{
  children: ReactNode
}>

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="container flex h-16 items-center justify-between gap-4">
          <BrandLogo tone="light" />
          <Button
            variant="outline"
            size="sm"
            className="text-primary"
            render={<Link href="/" />}
          >
            মূল সাইটে ফিরুন
          </Button>
        </div>
      </header>
      <main id="main-content" className="container flex-1 py-8">
        {children}
      </main>
    </div>
  )
}

