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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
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
                "relative flex min-h-11 flex-col items-center justify-center gap-0.5 px-1 pt-2 pb-1.5 text-[11px] leading-none transition-colors",
                active
                  ? "font-semibold text-primary"
                  : "font-medium text-muted-foreground hover:text-primary",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-0 h-[3px] w-8 rounded-b-full transition-opacity",
                  active ? "bg-primary opacity-100" : "opacity-0",
                )}
              />
              <span
                className={cn(
                  "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                  active ? "bg-accent text-primary" : "bg-transparent",
                )}
              >
                <Icon
                  className="size-[19px]"
                  strokeWidth={active ? 2.25 : 1.85}
                  aria-hidden="true"
                />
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
            "relative flex min-h-11 flex-col items-center justify-center gap-0.5 px-1 pt-2 pb-1.5 text-[11px] leading-none transition-colors",
            openMobile
              ? "font-semibold text-primary"
              : "font-medium text-muted-foreground hover:text-primary",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-0 h-[3px] w-8 rounded-b-full transition-opacity",
              openMobile ? "bg-primary opacity-100" : "opacity-0",
            )}
          />
          <span
            className={cn(
              "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
              openMobile ? "bg-accent text-primary" : "bg-transparent",
            )}
          >
            <Menu
              className="size-[19px]"
              strokeWidth={openMobile ? 2.25 : 1.85}
              aria-hidden="true"
            />
          </span>
          <span className="leading-tight">মেনু</span>
        </button>
      </div>
    </nav>
  )
}
