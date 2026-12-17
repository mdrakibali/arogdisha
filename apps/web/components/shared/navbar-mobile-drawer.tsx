"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

import { cn } from "cn"

import {
  MOBILE_DRAWER_CATEGORIES,
  UTILITY_BAR_CONFIG,
} from "@/constants/navigation.constant"
import type { DemoAuthUser } from "@/lib/demo-auth"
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

type NavbarMobileDrawerProps = {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly user: DemoAuthUser | null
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
            size="icon-sm"
            className="lg:hidden"
            aria-label="নেভিগেশন মেনু খুলুন"
          />
        }
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>

      <SheetContent side="right" showCloseButton={false} className="p-0">
        <SheetHeader className="flex-row items-center justify-between border-b border-border px-5 py-4">
          <SheetTitle className="text-base font-bold text-primary">
            সেবা খুঁজুন
          </SheetTitle>
          <SheetClose
            render={
              <Button variant="ghost" size="icon-sm" aria-label="মেনু বন্ধ করুন" />
            }
          >
            <X className="size-5" aria-hidden="true" />
          </SheetClose>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-4">
          <div className="flex flex-col gap-1">
            {MOBILE_DRAWER_CATEGORIES.map((item) => {
              const active = isRouteActive(pathname, item.href)
              return (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-base font-medium transition-colors",
                    active
                      ? "bg-accent font-semibold text-primary"
                      : "text-foreground hover:bg-muted hover:text-primary",
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>

          <div className="border-t border-border pt-4">
            <Link
              href="/complaints"
              aria-current={isRouteActive(pathname, "/complaints") ? "page" : undefined}
              onClick={() => onOpenChange(false)}
              className={cn(
                "block rounded-lg px-3 py-2.5 text-base font-medium transition-colors",
                isRouteActive(pathname, "/complaints")
                  ? "bg-accent font-semibold text-primary"
                  : "text-foreground hover:bg-muted hover:text-primary",
              )}
            >
              অভিযোগ
            </Link>
            <Link
              href="/contribute"
              onClick={() => onOpenChange(false)}
              className="block rounded-lg px-3 py-2.5 text-base font-semibold text-action transition-colors hover:bg-muted"
            >
              {UTILITY_BAR_CONFIG.contributeLabel}
            </Link>
          </div>

          <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
            {user ? (
              <>
                <Button
                  variant="action"
                  className="w-full"
                  render={
                    <Link
                      href="/account"
                      onClick={() => onOpenChange(false)}
                    />
                  }
                >
                  আমার অ্যাকাউন্ট ({user.name})
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full text-destructive"
                  onClick={onLogout}
                >
                  লগ আউট
                </Button>
              </>
            ) : (
              <Button
                variant="action"
                className="w-full"
                render={
                  <Link href="/login" onClick={() => onOpenChange(false)} />
                }
              >
                লগইন করুন
              </Button>
            )}
            <SheetClose
              render={<Button variant="outline" className="w-full" />}
            >
              মেনু বন্ধ করুন
            </SheetClose>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
