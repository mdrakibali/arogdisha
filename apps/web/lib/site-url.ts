import "server-only"

import { parseApiOrigin } from "@/lib/api-configuration"

/** The public address of this site, or `null` before a domain is configured. */
export function siteOrigin() {
  const value = process.env.NEXT_PUBLIC_WEB_URL
  if (!value) return null
  const { origin, protocol } = parseApiOrigin(value)
  return protocol === "https:" ? origin : null
}
