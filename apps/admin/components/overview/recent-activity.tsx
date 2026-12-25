import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { AdminAuditEventItem } from "@arogdisha/contracts"

import { formatAdminDateTime } from "@/lib/admin-display"
import {
  auditActionLabel,
  auditEntityLabel,
  auditEventHref,
} from "@/lib/audit-display"

/** The latest changes, so a wrong edit is noticed the same day. */
export function RecentActivity({ events }: { events: AdminAuditEventItem[] }) {
  if (!events.length) return null
  return (
    <section
      aria-labelledby="recent-activity-heading"
      className="space-y-3 rounded-xl border border-border bg-card p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="recent-activity-heading"
          className="text-xl font-bold text-primary"
        >
          সর্বশেষ পরিবর্তন
        </h2>
        <Link
          href="/audit-log"
          className="text-sm font-medium text-action underline-offset-4 hover:underline"
        >
          সব পরিবর্তন
        </Link>
      </div>
      <ul className="divide-y divide-border">
        {events.map((event) => {
          const href = auditEventHref(event)
          return (
            <li
              key={event.id}
              className="flex items-center justify-between gap-3 py-2.5 text-sm sm:text-base"
            >
              <span>
                <span className="font-semibold text-primary">
                  {auditEntityLabel(event.entityType)}
                </span>{" "}
                {auditActionLabel(event.action)}
                <span className="block text-xs text-muted-foreground sm:text-sm">
                  {formatAdminDateTime(event.createdAt)}
                </span>
              </span>
              {href ? (
                <Link
                  href={href}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1 text-sm font-medium text-action underline-offset-4 hover:underline"
                >
                  দেখুন
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
