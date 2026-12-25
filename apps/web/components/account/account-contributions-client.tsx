import { CONTRIBUTION_CATEGORY_LABELS } from "@arogdisha/contracts"
import Link from "next/link"
import { ChevronRight, Clock, FileCheck2, FileX2 } from "lucide-react"
import type { ContributionSummary } from "@arogdisha/contracts"
import { cn } from "cn"

import { EmptyState } from "@/components/shared/empty-state"
import { CONTRIBUTION_STATUS_LABELS } from "@/constants/account.constant"
import { getContributionStatusMeta } from "@/lib/account-status"
import { Button } from "@arogdisha/ui/components/ui/button"

const STATUS_ICONS = {
  approved: FileCheck2,
  rejected: FileX2,
  pending: Clock,
} as const

export function AccountContributionsList({
  items,
}: {
  items: ContributionSummary[]
}) {
  const pathname = "/account/contributions"
  const date = new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "medium",
    timeZone: "Asia/Dhaka",
  })

  if (!items.length) {
    return (
      <EmptyState
        title="এখনো কোনো তথ্য জমা দেননি"
        description="ডাক্তার, ক্লিনিক বা ফার্মেসির নতুন তথ্য জানা থাকলে যোগ করুন। আপনার এলাকার মানুষের কাজে লাগবে।"
      >
        <Button variant="action" size="lg" render={<Link href="/contribute" />}>
          নতুন তথ্য যোগ করুন
        </Button>
      </EmptyState>
    )
  }

  return (
    <ul className="space-y-2.5 sm:space-y-3">
      {items.map((item) => {
        const meta = getContributionStatusMeta(item.status)
        const StatusIcon = STATUS_ICONS[meta.tone]
        return (
          <li key={item.id}>
            <Link
              href={`${pathname}/${encodeURIComponent(item.id)}`}
              className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-action/40 hover:bg-muted/30"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      meta.className,
                    )}
                  >
                    <StatusIcon className="size-3.5" aria-hidden="true" />
                    {CONTRIBUTION_STATUS_LABELS[item.status]}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {date.format(new Date(item.updatedAt))}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-primary group-hover:text-action">
                  {CONTRIBUTION_CATEGORY_LABELS[item.category]}
                </h3>

                {item.sourceNote ? (
                  <p className="line-clamp-2 break-words text-sm text-muted-foreground">
                    {item.sourceNote}
                  </p>
                ) : null}
              </div>

              <ChevronRight
                className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
