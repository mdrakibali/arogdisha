"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Ambulance,
  Bookmark,
  Building2,
  Droplets,
  FlaskConical,
  HeartHandshake,
  Hospital,
  type LucideIcon,
  Map as MapIcon,
  MapPin,
  Menu,
  MessageCircleQuestion,
  MessagesSquare,
  PhoneCall,
  Pill,
  PlusCircle,
  Stethoscope,
  X,
} from "lucide-react"

import { cn } from "cn"

import { PersonPhoto } from "@/components/shared/person-photo"
import {
  MOBILE_DRAWER_CATEGORIES,
  UTILITY_BAR_CONFIG,
} from "@/constants/navigation.constant"
import type { NavbarUser } from "@/types/account.type"
import { isRouteActive } from "@/lib/navigation"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@arogdisha/ui/components/ui/sheet"

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "/hospitals": Hospital,
  "/doctors": Stethoscope,
  "/clinics": Building2,
  "/test-prices": FlaskConical,
  "/pharmacies": Pill,
  "/blood-banks": Droplets,
  "/ambulances": Ambulance,
  "/emergency": PhoneCall,
  "/assistant": MessageCircleQuestion,
  "/community": MessagesSquare,
  "/blood-donation": HeartHandshake,
  "/nearby": MapPin,
  "/map": MapIcon,
  "/saved": Bookmark,
}

type NavbarMobileDrawerProps = {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly user: NavbarUser | null
  readonly onLogout: () => void
}

export function NavbarMobileDrawer({
  open,
  onOpenChange,
  user,
  onLogout,
}: NavbarMobileDrawerProps) {
  const pathname = usePathname()

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="size-11 rounded-full lg:hidden"
            aria-label="নেভিগেশন মেনু খুলুন"
          />
        }
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>

      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-[min(88vw,360px)] p-0"
      >
        <SheetHeader className="flex-row items-center justify-between border-b border-border px-4 py-3.5">
          <div className="min-w-0">
            <SheetTitle className="text-base font-bold text-primary">
              সেবা খুঁজুন
            </SheetTitle>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3.5 text-action" aria-hidden="true" />
              <span>{UTILITY_BAR_CONFIG.districtLabel} · জরুরি ৯৯৯</span>
            </p>
          </div>
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon"
                className="size-11 rounded-full"
                aria-label="মেনু বন্ধ করুন"
              />
            }
          >
            <X className="size-5" aria-hidden="true" />
          </SheetClose>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-1 gap-1">
            {MOBILE_DRAWER_CATEGORIES.map((item) => {
              const Icon = CATEGORY_ICONS[item.href] ?? Hospital
              const active = isRouteActive(pathname, item.href)
              return (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors active:scale-[0.99]",
                    active
                      ? "bg-accent font-semibold text-primary"
                      : "text-foreground hover:bg-muted hover:text-primary",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg",
                      active
                        ? "bg-background text-primary shadow-xs"
                        : "bg-muted text-action",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>

          <div className="border-t border-border pt-3">
            <Link
              href="/contribute"
              onClick={() => onOpenChange(false)}
              className="flex min-h-11 items-center gap-3 rounded-xl bg-muted/80 px-3 py-2.5 text-[15px] font-semibold text-action transition-colors hover:bg-accent"
            >
              <PlusCircle className="size-5 shrink-0" aria-hidden="true" />
              <span>{UTILITY_BAR_CONFIG.contributeLabel}</span>
            </Link>
          </div>

          <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
            {user ? (
              <>
                <Button
                  variant="action"
                  className="min-h-11 w-full gap-2 rounded-xl"
                  render={
                    <Link href="/account" onClick={() => onOpenChange(false)} />
                  }
                >
                  <PersonPhoto
                    name={user.name}
                    image={user.image}
                    className="size-7 text-xs"
                  />
                  <span className="truncate">{user.name}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 w-full rounded-xl text-destructive"
                  onClick={onLogout}
                >
                  লগ আউট
                </Button>
              </>
            ) : (
              <Button
                variant="action"
                className="min-h-11 w-full rounded-xl"
                render={
                  <Link href="/login" onClick={() => onOpenChange(false)} />
                }
              >
                লগইন করুন
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
