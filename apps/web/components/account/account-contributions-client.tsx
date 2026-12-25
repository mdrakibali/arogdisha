import Link from "next/link"
import {
  ChevronRight,
  Clock,
  FileCheck2,
  FilePlus2,
  FileX2,
} from "lucide-react"
import type { ContributionSummary } from "@arogdisha/contracts"

import { cn } from "cn"
import {
  CONTRIBUTION_CATEGORY_LABELS,
  CONTRIBUTION_STATUS_LABELS,
} from "@/constants/account.constant"
import { Button } from "@arogdisha/ui/components/ui/button"

function statusMeta(status: ContributionSummary["status"]) {
  switch (status) {
    case "APPROVED":
      return {
        className: "bg-status-verified-bg text-status-verified",
        icon: FileCheck2,
      }
    case "REJECTED":
    case "WITHDRAWN":
      return {
        className: "bg-status-rejected-bg text-status-rejected",
        icon: FileX2,
      }
    default:
      return {
        className: "bg-status-pending-bg text-status-pending",
        icon: Clock,
      }
  }
}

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
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <FilePlus2 className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-semibold text-primary">
            এখনো কোনো অবদান নেই
          </p>
          <p className="text-sm text-muted-foreground">
            ডাক্তার, ক্লিনিক বা ব্লাড ব্যাংকের নতুন তথ্য জমা দিন।
          </p>
        </div>
        <Button
          variant="action"
          size="default"
          className="mt-1 rounded-lg"
          render={<Link href="/contribute" />}
        >
          নতুন তথ্য যোগ করুন
        </Button>
      </div>
    )
  }

  return (
    <ul className="space-y-2.5 sm:space-y-3">
      {items.map((item) => {
        const meta = statusMeta(item.status)
        const StatusIcon = meta.icon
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
