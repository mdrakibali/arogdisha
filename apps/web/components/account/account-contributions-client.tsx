import Link from "next/link"
import type { ContributionSummary } from "@arogdisha/contracts"

import {
  CONTRIBUTION_CATEGORY_LABELS,
  CONTRIBUTION_STATUS_LABELS,
} from "@/constants/account.constant"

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
  return items.length ? (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="space-y-2 rounded-xl border border-border bg-card p-5"
        >
          <Link
            href={`${pathname}/${encodeURIComponent(item.id)}`}
            className="font-semibold text-action underline"
          >
            {CONTRIBUTION_CATEGORY_LABELS[item.category]}
          </Link>
          <p>
            {CONTRIBUTION_STATUS_LABELS[item.status]} ·{" "}
            {date.format(new Date(item.updatedAt))}
          </p>
          {item.sourceNote ? (
            <p className="break-words text-muted-foreground">
              {item.sourceNote}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  ) : (
    <p className="rounded-xl border border-border bg-card p-5">
      এই পৃষ্ঠায় কোনো অবদান নেই।
    </p>
  )
}
