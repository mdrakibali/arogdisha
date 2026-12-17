"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, LogOut, MapPin, Menu, User, X } from "lucide-react"

import {
  MOBILE_DRAWER_CATEGORIES,
  NAV_DROPDOWN_GROUPS,
  PRIMARY_NAV_LINKS,
  UTILITY_BAR_CONFIG,
} from "@/constants/navigation.constant"
import { BrandLogo } from "@/components/shared/brand-logo"
import { useDemoAuth } from "@/hooks/use-demo-auth"
import { signOutDemoUser } from "@/lib/demo-auth"
import { ACCOUNT_NAV_ITEMS } from "@/mocks/account.mock"
import { Button, LinkButton } from "@arogdisha/ui/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@arogdisha/ui/components/ui/dropdown-menu"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@arogdisha/ui/components/ui/sheet"

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const router = useRouter()
  const demoUser = useDemoAuth()

  function handleLogout() {
    signOutDemoUser()
    setMobileOpen(false)
    router.push("/")
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-xs">
      <div className="border-b border-border bg-muted/70">
        <div className="container flex min-h-10 flex-wrap items-center justify-between gap-2 py-1.5 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 font-medium text-primary">
            <MapPin className="size-4 text-action" aria-hidden="true" />
            <span>{UTILITY_BAR_CONFIG.districtLabel}</span>
          </div>

          <p className="hidden text-muted-foreground md:block">
            {UTILITY_BAR_CONFIG.helplineSummary}
          </p>

          <Link
            href={UTILITY_BAR_CONFIG.contributeHref}
            className="font-semibold text-action transition-colors hover:text-primary"
          >
            {UTILITY_BAR_CONFIG.contributeLabel}
          </Link>
        </div>
      </div>

      <div className="container flex h-16 items-center justify-between gap-4">
        <BrandLogo tone="light" />

        <nav
          aria-label="মূল নেভিগেশন"
          className="hidden items-center gap-1 lg:flex"
        >
          {PRIMARY_NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-2.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted hover:text-primary"
            >
              {item.label}
            </Link>
          ))}

          {NAV_DROPDOWN_GROUPS.map((group) => (
            <DropdownMenu key={group.id}>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1 px-2.5 text-sm font-medium text-foreground hover:bg-muted hover:text-primary"
                  />
                }
              >
                <span>{group.label}</span>
                <ChevronDown className="size-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-60">
                {group.items.map((subItem) => (
                  <DropdownMenuItem
                    key={subItem.href + subItem.label}
                    render={<Link href={subItem.href} />}
                  >
                    {subItem.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {demoUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    className="hidden gap-2 rounded-full border-border px-2.5 text-primary sm:inline-flex"
                    aria-label="ব্যবহারকারী মেনু"
                  />
                }
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-accent text-primary">
                  <User className="size-3.5" aria-hidden="true" />
                </span>
                <span className="max-w-28 truncate text-sm font-semibold">
                  {demoUser.name}
                </span>
                <ChevronDown className="size-4" aria-hidden="true" />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-semibold text-primary">
                    {demoUser.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {demoUser.email}
                  </p>
                </div>
                <DropdownMenuSeparator />
                {ACCOUNT_NAV_ITEMS.map((item) => (
                  <DropdownMenuItem
                    key={item.id}
                    render={<Link href={item.href} />}
                  >
                    {item.label}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem render={<Link href="/contribute" />}>
                  + নতুন তথ্য যোগ করুন
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 size-4" aria-hidden="true" />
                  <span>লগ আউট</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <LinkButton
              href="/login"
              variant="action"
              size="sm"
              className="hidden sm:inline-flex"
            >
              লগইন
            </LinkButton>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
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
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="মেনু বন্ধ করুন"
                    />
                  }
                >
                  <X className="size-5" aria-hidden="true" />
                </SheetClose>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-4">
                <div className="flex flex-col gap-1">
                  {MOBILE_DRAWER_CATEGORIES.map((item) => (
                    <Link
                      key={item.href + item.label}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-muted hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>

                <div className="border-t border-border pt-4">
                  <Link
                    href="/complaints"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-muted hover:text-primary"
                  >
                    অভিযোগ
                  </Link>
                  <Link
                    href="/contribute"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-base font-semibold text-action transition-colors hover:bg-muted"
                  >
                    {UTILITY_BAR_CONFIG.contributeLabel}
                  </Link>
                </div>

                <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
                  {demoUser ? (
                    <>
                      <LinkButton
                        href="/account"
                        variant="action"
                        className="w-full"
                        onClick={() => setMobileOpen(false)}
                      >
                        আমার অ্যাকাউন্ট ({demoUser.name})
                      </LinkButton>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full text-destructive"
                        onClick={handleLogout}
                      >
                        লগ আউট
                      </Button>
                    </>
                  ) : (
                    <LinkButton
                      href="/login"
                      variant="action"
                      className="w-full"
                      onClick={() => setMobileOpen(false)}
                    >
                      লগইন করুন
                    </LinkButton>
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
        </div>
      </div>
    </header>
  )
}
