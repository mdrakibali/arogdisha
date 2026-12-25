"use client"

import Link from "next/link"
import {
  FilePlus2,
  LayoutGrid,
  type LucideIcon,
  Menu,
  ShieldCheck,
  Star,
} from "lucide-react"

import { cn } from "cn"

import { isAdminRouteActive } from "@/lib/navigation"
import { useSidebar } from "@arogdisha/ui/components/ui/sidebar"

type AdminBottomTab = {
  readonly label: string
  readonly href: string
  readonly icon: LucideIcon
}

const ADMIN_BOTTOM_TABS: readonly AdminBottomTab[] = [
  { label: "ওভারভিউ", href: "/", icon: LayoutGrid },
  { label: "জমা", href: "/submissions", icon: FilePlus2 },
  { label: "যাচাই", href: "/verification", icon: ShieldCheck },
  { label: "রিভিউ", href: "/reviews", icon: Star },
] as const

export function AdminMobileBottomNav({
  pathname,
}: {
  readonly pathname: string
}) {
  const { openMobile, setOpenMobile } = useSidebar()

  return (
    <nav
      aria-label="অ্যাডমিন মোবাইল দ্রুত নেভিগেশন"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_-4px_rgb(23_43_35_/_0.08)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-stretch px-1">
        {ADMIN_BOTTOM_TABS.map((item) => {
          const Icon = item.icon
          const active = isAdminRouteActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-medium transition-colors active:scale-95",
                active
                  ? "font-semibold text-primary"
                  : "text-muted-foreground hover:text-primary",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                  active ? "bg-accent text-primary" : "bg-transparent",
                )}
              >
                <Icon className="size-[18px]" aria-hidden="true" />
              </span>
              <span className="leading-tight">{item.label}</span>
            </Link>
          )
        })}

        <button
          type="button"
          onClick={() => setOpenMobile(true)}
          aria-expanded={openMobile}
          aria-label="সকল অ্যাডমিন মেনু খুলুন"
          className={cn(
            "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-medium transition-colors active:scale-95",
            openMobile
              ? "font-semibold text-primary"
              : "text-muted-foreground hover:text-primary",
          )}
        >
          <span
            className={cn(
              "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
              openMobile ? "bg-accent text-primary" : "bg-transparent",
            )}
          >
            <Menu className="size-[18px]" aria-hidden="true" />
          </span>
          <span className="leading-tight">মেনু</span>
        </button>
      </div>
    </nav>
  )
}

