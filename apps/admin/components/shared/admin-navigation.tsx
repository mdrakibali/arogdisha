"use client"

import Image from "next/image"
import Link from "next/link"
import {
  Activity,
  Ambulance,
  ArrowUpRight,
  BookOpen,
  Building2,
  ClipboardCheck,
  Droplets,
  FilePlus2,
  FlaskConical,
  Hospital,
  LayoutGrid,
  type LucideIcon,
  MessagesSquare,
  PanelLeft,
  ShieldCheck,
  Star,
  Stethoscope,
  Siren,
  Tag,
  UserRound,
  Users,
  X,
} from "lucide-react"
import { toBengaliNumber } from "@arogdisha/utils"

import { AdminUserAvatar } from "@/components/shared/admin-photo"
import {
  useAdminShellMeta,
  type AdminNavBadgeCounts,
} from "@/components/shared/admin-shell-context"
import { ADMIN_NAV_GROUPS } from "@/constants/navigation.constant"
import { ROLE_GUIDE } from "@/constants/role.constant"
import { webUrl } from "@/lib/api-configuration"
import { isAdminRouteActive } from "@/lib/navigation"
import type { AdminNavIconId } from "@/types/admin.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@arogdisha/ui/components/ui/sidebar"

const ADMIN_NAV_ICONS: Record<AdminNavIconId, LucideIcon> = {
  overview: LayoutGrid,
  hospitals: Hospital,
  doctors: Stethoscope,
  clinics: Building2,
  "blood-banks": Droplets,
  "pharmacies-ambulances": Ambulance,
  emergency: Siren,
  specialties: BookOpen,
  "medical-tests": FlaskConical,
  "test-prices": Tag,
  submissions: FilePlus2,
  reviews: Star,
  community: MessagesSquare,
  verification: ShieldCheck,
  "audit-log": Activity,
  contributors: Users,
}

function badgeCountFor(
  id: AdminNavIconId,
  counts: AdminNavBadgeCounts | null,
): number {
  if (!counts) return 0
  if (id === "submissions") return counts.submissions
  if (id === "reviews") return counts.reviews
  if (id === "community") return counts.community
  if (id === "verification") return counts.verification
  return 0
}

function formatBadge(count: number): string {
  return count > 99 ? `${toBengaliNumber(99)}+` : toBengaliNumber(count)
}

export function AdminNavigation({ pathname }: { readonly pathname: string }) {
  const { isMobile, state, toggleSidebar, setOpenMobile } = useSidebar()
  const { user, counts } = useAdminShellMeta()
  const isCollapsed = !isMobile && state === "collapsed"

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="flex-row items-center justify-between gap-2 px-4 py-5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar-ring group-data-[collapsible=icon]:hidden"
          onClick={() => setOpenMobile(false)}
        >
          <span className="inline-flex items-center rounded-lg bg-background px-2.5 py-1 shadow-xs">
            <Image
              src="/images/brand/arogdisha-logo.webp"
              alt="আরোগদিশা"
              width={144}
              height={48}
              priority
              unoptimized
              className="h-8 w-auto object-contain"
            />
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
          {isCollapsed ? (
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-background p-1 shadow-xs">
              <Image
                src="/images/brand/arogdisha-favicon.webp"
                alt="আরোগদিশা"
                width={32}
                height={32}
                priority
                unoptimized
                className="size-7 object-contain"
              />
            </span>
          ) : (
            <PanelLeft aria-hidden="true" />
          )}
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

      <SidebarContent className="px-3 py-2 pb-5 group-data-[collapsible=icon]:px-2">
        <nav
          aria-label="অ্যাডমিন নেভিগেশন"
          className="flex flex-col gap-5 group-data-[collapsible=icon]:gap-2"
        >
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.id} className="flex flex-col gap-1.5">
              {group.label ? (
                <p className="px-3 text-xs font-semibold text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
                  {group.label}
                </p>
              ) : null}
              <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
                {group.items.map((item) => {
                  const Icon = ADMIN_NAV_ICONS[item.id] ?? ClipboardCheck
                  const active = isAdminRouteActive(pathname, item.href)
                  const badge = badgeCountFor(item.id, counts)
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        size="default"
                        tooltip={
                          badge > 0
                            ? `${item.label} (${formatBadge(badge)})`
                            : item.label
                        }
                        isActive={active}
                        className="relative gap-3 rounded-lg px-3 py-2"
                        render={
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            aria-label={
                              badge > 0
                                ? `${item.label}, ${formatBadge(badge)}টি অপেক্ষমাণ`
                                : item.label
                            }
                            onClick={() => setOpenMobile(false)}
                          />
                        }
                      >
                        <Icon aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate group-data-[collapsible=icon]:hidden">
                          {item.label}
                        </span>
                        {badge > 0 ? (
                          <>
                            <span
                              aria-hidden="true"
                              className="inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-action px-1.5 py-0.5 text-[11px] leading-none font-bold text-primary-foreground group-data-[collapsible=icon]:hidden"
                            >
                              {formatBadge(badge)}
                            </span>
                            <span
                              aria-hidden="true"
                              className="absolute top-1.5 right-1.5 hidden size-2 rounded-full bg-action group-data-[collapsible=icon]:block"
                            />
                          </>
                        ) : null}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </div>
          ))}
        </nav>
      </SidebarContent>

      <SidebarFooter className="gap-2.5 border-t border-sidebar-border px-4 py-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
        <Link
          href="/profile"
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-sidebar-accent group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1"
          title={user ? `${user.name} — আমার প্রোফাইল` : "আমার প্রোফাইল দেখুন"}
        >
          {user ? (
            <AdminUserAvatar
              name={user.name}
              image={user.image}
              className="size-8 ring-1 ring-sidebar-border"
            />
          ) : (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground">
              <UserRound className="size-4" aria-hidden="true" />
            </span>
          )}
          <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-sm font-semibold text-sidebar-foreground">
              {user ? user.name : "আমার প্রোফাইল"}
            </span>
            {user ? (
              <span className="block truncate text-xs text-sidebar-foreground/70">
                {ROLE_GUIDE[user.role].label}
              </span>
            ) : null}
          </span>
        </Link>
        <Link
          href={webUrl || "/"}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="মূল ওয়েবসাইট দেখুন"
          title="মূল ওয়েবসাইট দেখুন"
          className="flex h-8 w-fit items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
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
