"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowUpRight } from "lucide-react"

import { AdminMobileBottomNav } from "@/components/shared/admin-mobile-bottom-nav"
import { AdminNavigation } from "@/components/shared/admin-navigation"
import { AdminShellMetaProvider } from "@/components/shared/admin-shell-context"
import { webUrl } from "@/lib/api-configuration"
import { findActiveAdminNavItem } from "@/lib/navigation"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@arogdisha/ui/components/ui/sidebar"

export function AdminShell({ children }: { readonly children: ReactNode }) {
  const pathname = usePathname()
  const activeItem = findActiveAdminNavItem(pathname)

  if (pathname === "/login" || pathname === "/forbidden") {
    return (
      <main id="main-content" className="min-h-screen bg-muted/40 px-4 py-8">
        {children}
      </main>
    )
  }

  return (
    <AdminShellMetaProvider>
      <SidebarProvider defaultOpen>
        <Link
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          মূল বিষয়বস্তুতে যান
        </Link>
        <AdminNavigation pathname={pathname} />
        <SidebarInset className="min-w-0 bg-muted/40 pb-20 md:pb-0">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2.5 border-b border-border bg-background/95 px-3.5 backdrop-blur-md sm:px-7 md:h-16">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <SidebarTrigger
                aria-label="নেভিগেশন মেনু খুলুন"
                className="size-10 rounded-full md:hidden"
              />
              <div className="flex min-w-0 items-center gap-1.5 text-sm sm:gap-2">
                <span className="hidden text-muted-foreground sm:inline">
                  অ্যাডমিন
                </span>
                <span
                  className="hidden text-muted-foreground sm:inline"
                  aria-hidden="true"
                >
                  /
                </span>
                <span className="truncate font-semibold text-primary">
                  {activeItem?.label ?? "ওভারভিউ"}
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="min-h-10 gap-1.5 rounded-xl text-primary"
              render={
                <Link
                  href={webUrl || "/"}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <span className="hidden sm:inline">ওয়েবসাইট দেখুন</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Button>
          </header>

          <main
            id="main-content"
            className="mx-auto w-full max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8"
          >
            {children}
          </main>
        </SidebarInset>
        <AdminMobileBottomNav pathname={pathname} />
      </SidebarProvider>
    </AdminShellMetaProvider>
  )
}
