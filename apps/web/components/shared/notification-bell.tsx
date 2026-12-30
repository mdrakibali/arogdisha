"use client"

import { useState, type ComponentProps } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import { cn } from "cn"
import { toBengaliNumber } from "@arogdisha/utils"

import { useNotifications } from "@/hooks/use-notifications"
import { timeAgo } from "@/lib/community"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@arogdisha/ui/components/ui/popover"
import { Skeleton } from "@arogdisha/ui/components/ui/skeleton"

/** `/staff` leads out of this site, so it needs a real page load. */
function NoticeLink({
  href,
  ...props
}: ComponentProps<"a"> & { href: string }) {
  return href.startsWith("/staff/") ? (
    <a href={href} {...props} />
  ) : (
    <Link href={href} {...props} />
  )
}

/** Shown to signed-in people only. */
export function NotificationBell() {
  const { unread, panel, open, loadMore } = useNotifications()
  const [shown, setShown] = useState(false)
  const { status, items, nextPage } = panel

  function change(next: boolean) {
    setShown(next)
    if (next) void open()
  }

  return (
    <Popover open={shown} onOpenChange={change}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="relative size-11 rounded-full text-primary"
            aria-label={
              unread
                ? `নোটিফিকেশন, নতুন ${toBengaliNumber(unread)}টি`
                : "নোটিফিকেশন"
            }
          />
        }
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread ? (
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold text-destructive-foreground"
          >
            {unread > 9 ? "৯+" : toBengaliNumber(unread)}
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
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.id}>
              <NoticeLink
                href={item.href}
                onClick={() => setShown(false)}
                className={cn(
                  "block space-y-0.5 px-4 py-3 text-base transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
                  !item.isRead && "bg-accent/60 font-semibold",
                )}
              >
                <span className="block text-primary">{item.title}</span>
                <span className="block text-sm font-normal text-muted-foreground">
                  {timeAgo(item.createdAt)}
                </span>
              </NoticeLink>
            </li>
          ))}
        </ul>
        {status === "loading" && !items.length ? (
          <div role="status" className="space-y-3 px-4 py-4">
            <span className="sr-only">নোটিফিকেশন আসছে</span>
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : null}
        {status === "ready" && !items.length ? (
          <p className="px-4 py-6 text-center text-base text-muted-foreground">
            এখনো নতুন কিছু নেই।
          </p>
        ) : null}
        {status === "error" ? (
          <p role="alert" className="px-4 pt-4 text-center text-base">
            নোটিফিকেশন আনা যায়নি।
          </p>
        ) : null}
        {status === "error" || (items.length && nextPage) ? (
          <Button
            type="button"
            variant="ghost"
            disabled={status === "loading"}
            onClick={() => void loadMore()}
            className="min-h-11 w-full rounded-none text-base text-action"
          >
            {status === "error"
              ? "আবার চেষ্টা করুন"
              : status === "loading"
                ? "আসছে..."
                : "আরও দেখুন"}
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
