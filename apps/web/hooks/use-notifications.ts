"use client"

import { useEffect, useEffectEvent, useState } from "react"
import type { NotificationItem } from "@arogdisha/contracts"

import { useRefresh } from "@/hooks/use-refresh"
import { socialClient } from "@/lib/social-client"

const REFRESH_MS = 20_000

type NotificationPanel = {
  readonly status: "loading" | "ready" | "error"
  readonly items: readonly NotificationItem[]
  /** The next page to ask for, or null when everything is shown. */
  readonly nextPage: number | null
}

const CLOSED: NotificationPanel = { status: "loading", items: [], nextPage: 1 }

/** Only the unread number is kept fresh. The list waits for `open`. */
export function useNotifications() {
  const [unread, setUnread] = useState(0)
  const [panel, setPanel] = useState(CLOSED)

  const refreshCount = () =>
    socialClient.countNotifications().then(
      ({ data }) => setUnread(data.unread),
      // The number simply stays as it was until the next try.
      () => undefined,
    )
  useRefresh(refreshCount, REFRESH_MS)
  const firstCount = useEffectEvent(refreshCount)
  useEffect(() => {
    void firstCount()
  }, [])

  async function loadPage(page: number, shown: readonly NotificationItem[]) {
    setPanel({ status: "loading", items: shown, nextPage: page })
    try {
      const { data, meta } = await socialClient.listNotifications({ page })
      const known = new Set(shown.map(({ id }) => id))
      setPanel({
        status: "ready",
        items: [...shown, ...data.filter(({ id }) => !known.has(id))],
        nextPage: page < meta.totalPages ? page + 1 : null,
      })
      return true
    } catch {
      setPanel({ status: "error", items: shown, nextPage: page })
      return false
    }
  }

  /** Marks them read only after the person can see them. */
  async function open() {
    if (!(await loadPage(1, [])) || !unread) return
    setUnread(0)
    await socialClient.markNotificationsRead().catch(() => undefined)
  }

  const loadMore = () =>
    panel.nextPage ? loadPage(panel.nextPage, panel.items) : undefined

  return { unread, panel, open, loadMore }
}
