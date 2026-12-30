"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Home,
  type LucideIcon,
  Menu,
  Plus,
  PhoneCall,
  Stethoscope,
} from "lucide-react"
import { cn } from "cn"

import { useAccountName } from "@/components/shared/account-provider"
import { MOBILE_BOTTOM_NAV_ITEMS } from "@/constants/navigation.constant"
import { isRouteActive } from "@/lib/navigation"
import type {
  BottomNavIconId,
  MobileBottomNavProps,
} from "@/types/navigation.type"

const BOTTOM_NAV_ICONS: Record<BottomNavIconId, LucideIcon> = {
  home: Home,
  doctors: Stethoscope,
  community: Plus,
  emergency: PhoneCall,
}

const WRITE_POST = "/community?write=1"
const WRITE_AFTER_LOGIN = `/login?next=${encodeURIComponent(WRITE_POST)}`

export function MobileBottomNav({
  menuOpen,
  onOpenMenu,
}: MobileBottomNavProps) {
  const pathname = usePathname()
  const signedOut = useAccountName() === null

  return (
    <nav
      aria-label="মোবাইল দ্রুত নেভিগেশন"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-stretch px-1">
        {MOBILE_BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = BOTTOM_NAV_ICONS[item.id]
          const active = isRouteActive(pathname, item.href)
          if (item.id === "community")
            return (
              <Link
                key={item.href}
                href={
                  !active
                    ? item.href
                    : signedOut
                      ? WRITE_AFTER_LOGIN
                      : WRITE_POST
                }
                data-tour={item.href}
                aria-current={active ? "page" : undefined}
                aria-label={
                  active ? `${item.label}তে নতুন পোস্ট লিখুন` : undefined
                }
                className="group relative flex flex-col items-center justify-end px-1 pb-1.5 text-[11px] leading-tight font-semibold text-primary focus-visible:outline-none"
              >
                <span className="absolute -top-6 flex size-15 items-center justify-center rounded-full bg-action text-action-foreground shadow-lg ring-4 ring-background transition-transform group-focus-visible:ring-ring group-active:scale-95 motion-reduce:transition-none">
                  <Plus
                    className="size-8"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                </span>
                {item.label}
              </Link>
            )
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
