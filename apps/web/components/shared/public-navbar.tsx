"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, MapPin, Search } from "lucide-react"

import { cn } from "cn"

import { BrandLogo } from "@/components/shared/brand-logo"
import { MobileBottomNav } from "@/components/shared/mobile-bottom-nav"
import { NavbarMobileDrawer } from "@/components/shared/navbar-mobile-drawer"
import { NavbarUserMenu } from "@/components/shared/navbar-user-menu"
import { NotificationBell } from "@/components/shared/notification-bell"
import {
  NAV_DROPDOWN_GROUPS,
  PRIMARY_NAV_LINKS,
  UTILITY_BAR_CONFIG,
} from "@/constants/navigation.constant"
import { useSignOut } from "@/hooks/use-sign-out"
import type { NavbarUser } from "@/types/account.type"
import { isRouteActive } from "@/lib/navigation"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@arogdisha/ui/components/ui/alert-dialog"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@arogdisha/ui/components/ui/dropdown-menu"

export function PublicNavbar({ user }: { user: NavbarUser | null }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const pathname = usePathname()
  const signOut = useSignOut()
  const [logoutError, setLogoutError] = useState(false)

  function requestLogout() {
    setMobileOpen(false)
    setLogoutDialogOpen(true)
  }

  async function confirmLogout() {
    setLogoutDialogOpen(false)
    setLogoutError(!(await signOut()))
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md">
        {logoutError ? (
          <p role="alert" className="container py-2 text-destructive">
            লগ আউট করা যায়নি। আবার চেষ্টা করুন।
          </p>
        ) : null}
        <div className="hidden border-b border-border bg-muted/70 sm:block">
          <div className="container flex min-h-9 items-center justify-between gap-2 py-1 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 font-medium text-primary">
              <MapPin className="size-4 text-action" aria-hidden="true" />
              <span>{UTILITY_BAR_CONFIG.districtLabel}</span>
            </div>

            <p className="hidden text-muted-foreground md:block">
              {UTILITY_BAR_CONFIG.helplineSummary}
            </p>

            <Link
              href={UTILITY_BAR_CONFIG.contributeHref}
              data-tour="contribute"
              className="font-semibold text-action transition-colors hover:text-primary"
            >
              {UTILITY_BAR_CONFIG.contributeLabel}
            </Link>
          </div>
        </div>

        <div className="container flex h-14 items-center justify-between gap-3 sm:h-16 sm:gap-4">
          <BrandLogo tone="light" />

          <nav
            aria-label="মূল নেভিগেশন"
            className="hidden items-center gap-1 lg:flex"
          >
            {PRIMARY_NAV_LINKS.map((item) => {
              const active = isRouteActive(pathname, item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-tour={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent font-semibold text-primary"
                      : "text-foreground hover:bg-muted hover:text-primary",
                  )}
                >
                  {item.label}
                </Link>
              )
            })}

            {NAV_DROPDOWN_GROUPS.map((group) => {
              const groupActive = group.items.some((subItem) =>
                isRouteActive(pathname, subItem.href),
              )
              return (
                <DropdownMenu key={group.id}>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="sm"
                        data-tour={group.id}
                        className={cn(
                          "gap-1 px-2.5 text-sm font-medium",
                          groupActive
                            ? "bg-accent font-semibold text-primary"
                            : "text-foreground hover:bg-muted hover:text-primary",
                        )}
                      />
                    }
                  >
                    <span>{group.label}</span>
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-60">
                    {group.items.map((subItem) => {
                      const subActive = isRouteActive(pathname, subItem.href)
                      return (
                        <DropdownMenuItem
                          key={subItem.href + subItem.label}
                          className={
                            subActive
                              ? "bg-accent font-semibold text-primary"
                              : undefined
                          }
                          render={
                            <Link
                              href={subItem.href}
                              aria-current={subActive ? "page" : undefined}
                            />
                          }
                        >
                          {subItem.label}
                        </DropdownMenuItem>
                      )
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              )
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="size-11 rounded-full text-primary lg:hidden"
              aria-label="সার্চ করুন"
              render={<Link href="/search" />}
            >
              <Search className="size-5" aria-hidden="true" />
            </Button>
            {user ? <NotificationBell /> : null}
            <div data-tour="account">
              <NavbarUserMenu user={user} onLogout={requestLogout} />
            </div>
            <NavbarMobileDrawer
              open={mobileOpen}
              onOpenChange={setMobileOpen}
              user={user}
              onLogout={requestLogout}
            />
          </div>
        </div>

        <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="text-lg font-bold text-primary">
                লগ আউট করতে চান?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm text-muted-foreground sm:text-base">
                এই ডিভাইস থেকে আপনার বর্তমান সেশন শেষ হয়ে যাবে। পুনরায় কমেন্ট বা
                তথ্য জমা দিতে আবার লগইন করতে হবে।
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>বাতিল করুন</AlertDialogCancel>
              <AlertDialogAction variant="action" onClick={confirmLogout}>
                হ্যাঁ, লগ আউট করুন
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </header>

      <MobileBottomNav
        menuOpen={mobileOpen}
        onOpenMenu={() => setMobileOpen(true)}
      />
    </>
  )
}
