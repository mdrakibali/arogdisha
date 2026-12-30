"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Home,
  type LucideIcon,
  Menu,
  MessagesSquare,
  PhoneCall,
  Stethoscope,
} from "lucide-react"
import { cn } from "cn"

import { MOBILE_BOTTOM_NAV_ITEMS } from "@/constants/navigation.constant"
import { isRouteActive } from "@/lib/navigation"
import type {
  BottomNavIconId,
  MobileBottomNavProps,
} from "@/types/navigation.type"

const BOTTOM_NAV_ICONS: Record<BottomNavIconId, LucideIcon> = {
  home: Home,
  doctors: Stethoscope,
  community: MessagesSquare,
  emergency: PhoneCall,
}

export function MobileBottomNav({
  menuOpen,
  onOpenMenu,
}: MobileBottomNavProps) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="মোবাইল দ্রুত নেভিগেশন"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-stretch px-1">
        {MOBILE_BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = BOTTOM_NAV_ICONS[item.id]
          const active = isRouteActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              data-tour={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 flex-col items-center justify-center gap-0.5 px-1 pt-2 pb-1.5 text-[11px] leading-none transition-colors",
                active
                  ? "font-semibold text-primary"
                  : item.emphasis
                    ? "font-medium text-destructive"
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
                  active
                    ? "bg-accent text-primary"
                    : item.emphasis
                      ? "bg-destructive/10 text-destructive"
                      : "bg-transparent",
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
          onClick={onOpenMenu}
          data-tour="menu"
          aria-expanded={menuOpen}
          aria-label="আরও মেনু খুলুন"
          className={cn(
            "relative flex min-h-11 flex-col items-center justify-center gap-0.5 px-1 pt-2 pb-1.5 text-[11px] leading-none transition-colors",
            menuOpen
              ? "font-semibold text-primary"
              : "font-medium text-muted-foreground hover:text-primary",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-0 h-[3px] w-8 rounded-b-full transition-opacity",
              menuOpen ? "bg-primary opacity-100" : "opacity-0",
            )}
          />
          <span
            className={cn(
              "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
              menuOpen ? "bg-accent text-primary" : "bg-transparent",
            )}
          >
            <Menu
              className="size-[19px]"
              strokeWidth={menuOpen ? 2.25 : 1.85}
              aria-hidden="true"
            />
          </span>
          <span className="leading-tight">মেনু</span>
        </button>
      </div>
    </nav>
  )
}
