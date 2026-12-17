import { ADMIN_NAV_GROUPS } from "@/constants/navigation.constant"
import type { AdminNavItem } from "@/types/admin.type"

export function isAdminRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function findActiveAdminNavItem(
  pathname: string,
): AdminNavItem | undefined {
  for (const group of ADMIN_NAV_GROUPS) {
    for (const item of group.items) {
      if (isAdminRouteActive(pathname, item.href)) {
        return item
      }
    }
  }
  return undefined
}

