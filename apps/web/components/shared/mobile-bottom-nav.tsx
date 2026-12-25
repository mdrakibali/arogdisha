"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Home,
  type LucideIcon,
  Menu,
  PhoneCall,
  Search,
  Stethoscope,
} from "lucide-react"

import { cn } from "cn"

import { isRouteActive } from "@/lib/navigation"

type BottomNavItem = {
  readonly label: string
  readonly href: string
  readonly icon: LucideIcon
  readonly emphasis?: boolean
}

const BOTTOM_NAV_ITEMS: readonly BottomNavItem[] = [
  { label: "হোম", href: "/", icon: Home },
  { label: "খুঁজুন", href: "/search", icon: Search },
  { label: "ডাক্তার", href: "/doctors", icon: Stethoscope },
  { label: "জরুরি", href: "/emergency", icon: PhoneCall, emphasis: true },
] as const

type MobileBottomNavProps = {
  readonly menuOpen: boolean
  readonly onOpenMenu: () => void
}

export function MobileBottomNav({
  menuOpen,
  onOpenMenu,
}: MobileBottomNavProps) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="মোবাইল দ্রুত নেভিগেশন"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_-4px_rgb(23_43_35_/_0.08)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-stretch px-1">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = isRouteActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-medium transition-colors active:scale-95",
                active
                  ? "font-semibold text-primary"
                  : item.emphasis
                    ? "text-destructive"
                    : "text-muted-foreground hover:text-primary",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                  active
                    ? "bg-accent text-primary"
                    : item.emphasis
                      ? "bg-destructive/10 text-destructive"
                      : "bg-transparent",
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
          onClick={onOpenMenu}
          aria-expanded={menuOpen}
          aria-label="আরও মেনু খুলুন"
          className={cn(
            "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-medium transition-colors active:scale-95",
            menuOpen
              ? "font-semibold text-primary"
              : "text-muted-foreground hover:text-primary",
          )}
        >
          <span
            className={cn(
              "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
              menuOpen ? "bg-accent text-primary" : "bg-transparent",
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

