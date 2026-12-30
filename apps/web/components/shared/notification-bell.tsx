"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import { cn } from "cn"
import type { NotificationList } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { useRefresh } from "@/hooks/use-refresh"
import { timeAgo } from "@/lib/community"
import { socialClient } from "@/lib/social-client"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@arogdisha/ui/components/ui/popover"

const REFRESH_MS = 45_000
const EMPTY: NotificationList = { unread: 0, items: [] }

/** Shown to signed-in people only. */
export function NotificationBell() {
  const [list, setList] = useState(EMPTY)
  const [open, setOpen] = useState(false)

  function refresh() {
    // While the list is open its "new" marks must not vanish under the reader.
    if (open) return
    socialClient.listNotifications().then(
      ({ data }) => setList(data),
      () => undefined,
    )
  }
  useRefresh(refresh, REFRESH_MS)
  useEffect(() => {
    let active = true
    socialClient.listNotifications().then(
      ({ data }) => active && setList(data),
      () => undefined,
    )
    return () => {
      active = false
    }
  }, [])

  function change(next: boolean) {
    setOpen(next)
    if (next && list.unread) {
      setList({ ...list, unread: 0 })
      void socialClient.markNotificationsRead().catch(() => undefined)
    }
  }

  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="relative size-11 rounded-full text-primary"
            aria-label={
              list.unread
                ? `নোটিফিকেশন, নতুন ${toBengaliNumber(list.unread)}টি`
                : "নোটিফিকেশন"
            }
          />
        }
      >
        <Bell className="size-5" aria-hidden="true" />
        {list.unread ? (
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold text-white"
          >
            {list.unread > 9 ? "৯+" : toBengaliNumber(list.unread)}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[70vh] w-80 max-w-[calc(100vw-2rem)] gap-0 overflow-y-auto p-0"
      >
        <h2 className="border-b border-border px-4 py-3 text-base font-bold text-primary">
          নোটিফিকেশন
        </h2>
        {list.items.length ? (
          <ul className="divide-y divide-border">
            {list.items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block space-y-0.5 px-4 py-3 text-base transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
                    !item.isRead && "bg-accent/60 font-semibold",
                  )}
                >
                  <span className="block text-primary">{item.title}</span>
                  <span className="block text-sm font-normal text-muted-foreground">
                    {timeAgo(item.createdAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-6 text-center text-base text-muted-foreground">
            এখনো নতুন কিছু নেই।
          </p>
        )}
      </PopoverContent>
    </Popover>
  )
}
