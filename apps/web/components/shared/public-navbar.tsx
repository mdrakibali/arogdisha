"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, MapPin } from "lucide-react"

import { BrandLogo } from "@/components/shared/brand-logo"
import { NavbarMobileDrawer } from "@/components/shared/navbar-mobile-drawer"
import { NavbarUserMenu } from "@/components/shared/navbar-user-menu"
import {
  NAV_DROPDOWN_GROUPS,
  PRIMARY_NAV_LINKS,
  UTILITY_BAR_CONFIG,
} from "@/constants/navigation.constant"
import { useDemoAuth } from "@/hooks/use-demo-auth"
import { signOutDemoUser } from "@/lib/demo-auth"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@arogdisha/ui/components/ui/dropdown-menu"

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
          <NavbarUserMenu user={demoUser} onLogout={handleLogout} />
          <NavbarMobileDrawer
            open={mobileOpen}
            onOpenChange={setMobileOpen}
            user={demoUser}
            onLogout={handleLogout}
          />
        </div>
      </div>
    </header>
  )
}
