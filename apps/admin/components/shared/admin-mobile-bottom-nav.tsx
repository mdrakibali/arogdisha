"use client"

import Link from "next/link"
import {
  FilePlus2,
  LayoutGrid,
  type LucideIcon,
  Menu,
  ShieldCheck,
  Star,
} from "lucide-react"
import { cn } from "cn"
import { toBengaliNumber } from "@arogdisha/utils"

import {
  useAdminShellMeta,
  type AdminNavBadgeCounts,
} from "@/components/shared/admin-shell-context"
import { ADMIN_BOTTOM_TABS } from "@/constants/navigation.constant"
import { isAdminRouteActive } from "@/lib/navigation"
import type { AdminBottomTabIconId } from "@/types/admin.type"
import { useSidebar } from "@arogdisha/ui/components/ui/sidebar"

const ADMIN_BOTTOM_TAB_ICONS: Record<AdminBottomTabIconId, LucideIcon> = {
  overview: LayoutGrid,
  submissions: FilePlus2,
  verification: ShieldCheck,
  reviews: Star,
}

function tabBadge(
  id: AdminBottomTabIconId,
  counts: AdminNavBadgeCounts | null,
): number {
  if (!counts) return 0
  if (id === "submissions") return counts.submissions
  if (id === "verification") return counts.verification
  if (id === "reviews") return counts.reviews
  return 0
}

export function AdminMobileBottomNav({
  pathname,
}: {
  readonly pathname: string
}) {
  const { openMobile, setOpenMobile } = useSidebar()
  const { counts } = useAdminShellMeta()

  return (
    <nav
      aria-label="অ্যাডমিন মোবাইল দ্রুত নেভিগেশন"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-stretch px-1">
        {ADMIN_BOTTOM_TABS.map((item) => {
          const Icon = ADMIN_BOTTOM_TAB_ICONS[item.id]
          const active = isAdminRouteActive(pathname, item.href)
          const badge = tabBadge(item.id, counts)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              aria-label={
                badge > 0
                  ? `${item.label}, ${toBengaliNumber(badge)}টি অপেক্ষমাণ`
                  : item.label
              }
              className={cn(
                "relative flex min-h-11 flex-col items-center justify-center gap-0.5 px-1 pt-2 pb-1.5 text-[11px] leading-none transition-colors",
                active
                  ? "font-semibold text-primary"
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
                  "relative flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                  active ? "bg-accent text-primary" : "bg-transparent",
                )}
              >
                <Icon
                  className="size-[19px]"
                  strokeWidth={active ? 2.25 : 1.85}
                  aria-hidden="true"
                />
                {badge > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 right-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-action px-1 py-px text-[9px] leading-none font-bold text-primary-foreground"
                  >
                    {badge > 99 ? "৯৯+" : toBengaliNumber(badge)}
                  </span>
                ) : null}
              </span>
              <span className="leading-tight">{item.label}</span>
            </Link>
          )
        })}

        <button
          type="button"
          onClick={() => setOpenMobile(true)}
          aria-expanded={openMobile}
          aria-label="সকল অ্যাডমিন মেনু খুলুন"
          className={cn(
            "relative flex min-h-11 flex-col items-center justify-center gap-0.5 px-1 pt-2 pb-1.5 text-[11px] leading-none transition-colors",
            openMobile
              ? "font-semibold text-primary"
              : "font-medium text-muted-foreground hover:text-primary",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-0 h-[3px] w-8 rounded-b-full transition-opacity",
              openMobile ? "bg-primary opacity-100" : "opacity-0",
            )}
          />
          <span
            className={cn(
              "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
              openMobile ? "bg-accent text-primary" : "bg-transparent",
            )}
          >
            <Menu
              className="size-[19px]"
              strokeWidth={openMobile ? 2.25 : 1.85}
              aria-hidden="true"
            />
          </span>
          <span className="leading-tight">মেনু</span>
        </button>
      </div>
    </nav>
  )
}
