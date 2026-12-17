"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Activity,
  Ambulance,
  ArrowUpRight,
  Building2,
  ClipboardCheck,
  Droplets,
  FilePlus2,
  LayoutGrid,
  type LucideIcon,
  MessageSquareWarning,
  PanelLeft,
  ShieldCheck,
  Star,
  Stethoscope,
  Tag,
  Users,
  X,
} from "lucide-react"

import { ADMIN_NAV_GROUPS } from "@/constants/navigation.constant"
import { findActiveAdminNavItem, isAdminRouteActive } from "@/lib/navigation"
import type { AdminNavIconId } from "@/types/admin.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@arogdisha/ui/components/ui/sidebar"

const ADMIN_NAV_ICONS: Record<AdminNavIconId, LucideIcon> = {
  overview: LayoutGrid,
  doctors: Stethoscope,
  clinics: Building2,
  "blood-banks": Droplets,
  "pharmacies-ambulances": Ambulance,
  "test-prices": Tag,
  submissions: FilePlus2,
  reviews: Star,
  complaints: MessageSquareWarning,
  verification: ShieldCheck,
  "audit-log": Activity,
  contributors: Users,
}

function BrandMark() {
  return (
    <Image
      src="/images/brand/arogdisha-logo.png"
      alt=""
      width={36}
      height={36}
      className="size-9 shrink-0 rounded-lg border border-border bg-white object-contain p-0.5"
    />
  )
}

function AdminNavigation({ pathname }: { readonly pathname: string }) {
  const { isMobile, state, toggleSidebar, setOpenMobile } = useSidebar()
  const isCollapsed = !isMobile && state === "collapsed"

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="flex-row items-center justify-between gap-2 px-4 py-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar-ring group-data-[collapsible=icon]:hidden"
          onClick={() => setOpenMobile(false)}
        >
          <BrandMark />
          <span className="min-w-0 text-sm font-bold text-sidebar-foreground">
            আরোগদিশা
            <span className="block text-xs font-medium text-sidebar-foreground/75">
              অ্যাডমিন প্যানেল
            </span>
          </span>
        </Link>

        <Button
          type="button"
          variant="ghost"
          size={isCollapsed ? "icon" : "icon-sm"}
          aria-label={isCollapsed ? "সাইডবার খুলুন" : "সাইডবার ছোট করুন"}
          title={isCollapsed ? "সাইডবার খুলুন" : "সাইডবার ছোট করুন"}
          aria-expanded={!isCollapsed}
          onClick={toggleSidebar}
          className="hidden text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground md:inline-flex"
        >
          {isCollapsed ? <BrandMark /> : <PanelLeft aria-hidden="true" />}
        </Button>

        <Button
          type="button"
          aria-label="সাইডবার বন্ধ করুন"
          variant="ghost"
          size="icon-sm"
          onClick={() => setOpenMobile(false)}
          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground md:hidden"
        >
          <X aria-hidden="true" />
        </Button>
      </SidebarHeader>

      <SidebarContent className="px-3 pb-4 group-data-[collapsible=icon]:px-2">
        <nav
          aria-label="অ্যাডমিন নেভিগেশন"
          className="flex flex-col gap-4 group-data-[collapsible=icon]:gap-2"
        >
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.id} className="flex flex-col gap-1">
              {group.label ? (
                <p className="px-3 text-xs font-semibold text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
                  {group.label}
                </p>
              ) : null}
              <SidebarMenu className="gap-0.5 group-data-[collapsible=icon]:items-center">
                {group.items.map((item) => {
                  const Icon = ADMIN_NAV_ICONS[item.id] ?? ClipboardCheck
                  const active = isAdminRouteActive(pathname, item.href)
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        size="default"
                        tooltip={item.label}
                        isActive={active}
                        className="gap-2.5 rounded-lg px-3"
                        render={
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            aria-label={item.label}
                            onClick={() => setOpenMobile(false)}
                          />
                        }
                      >
                        <Icon aria-hidden="true" />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {item.label}
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </div>
          ))}
        </nav>
      </SidebarContent>

      <SidebarFooter className="gap-2 border-t border-sidebar-border px-4 py-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
        <div className="flex items-center gap-2.5 group-data-[collapsible=icon]:hidden">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-bold text-sidebar-accent-foreground">
            রা
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-sidebar-foreground">
              মো. রাকিব আলী
            </p>
            <p className="truncate text-xs text-sidebar-foreground/75">
              প্রধান মডারেটর (ডেমো)
            </p>
          </div>
        </div>
        <Link
          href="http://127.0.0.1:3000"
          target="_blank"
          rel="noreferrer"
          aria-label="মূল ওয়েবসাইট দেখুন"
          title="মূল ওয়েবসাইট দেখুন"
          className="flex h-8 w-fit items-center gap-1.5 rounded-md px-2 text-xs font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <span className="group-data-[collapsible=icon]:hidden">
            মূল ওয়েবসাইট দেখুন
          </span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </SidebarFooter>
    </Sidebar>
  )
}

export function AdminShell({ children }: { readonly children: ReactNode }) {
  const pathname = usePathname()
  const activeItem = findActiveAdminNavItem(pathname)

  return (
    <SidebarProvider defaultOpen>
      <AdminNavigation pathname={pathname} />
      <SidebarInset className="min-w-0 bg-muted/40">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-background px-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <SidebarTrigger
              aria-label="নেভিগেশন মেনু খুলুন"
              className="md:hidden"
            />
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="text-muted-foreground">অ্যাডমিন</span>
              <span className="text-muted-foreground" aria-hidden="true">
                /
              </span>
              <span className="truncate font-semibold text-primary">
                {activeItem?.label ?? "ওভারভিউ"}
              </span>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-primary"
            render={
              <Link
                href="http://127.0.0.1:3000"
                target="_blank"
                rel="noreferrer"
              />
            }
          >
            <span className="hidden sm:inline">ওয়েবসাইট দেখুন</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Button>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

