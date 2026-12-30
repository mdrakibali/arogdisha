"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

/** The feed grows while scrolling and the map fills the screen. */
const WITHOUT_FOOTER = new Set(["/community", "/map"])

export function FooterSlot({ children }: { readonly children: ReactNode }) {
  return WITHOUT_FOOTER.has(usePathname()) ? null : children
}
