import "server-only"

import { refresh, revalidatePath } from "next/cache"

export function refreshAccountRoute(
  path:
    | "/account"
    | "/account/reviews"
    | "/account/settings"
    | "/account/contributions",
  detail?: string,
) {
  revalidatePath(path)
  if (detail) revalidatePath(`${path}/${encodeURIComponent(detail)}`)
  refresh()
}
