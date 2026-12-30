import { BadgeCheck, CircleUserRound } from "lucide-react"
import type { CommunityPost } from "@arogdisha/contracts"

import { contributorBadge, timeAgo } from "@/lib/community"

export function AuthorLine({
  author,
  createdAt,
}: Pick<CommunityPost, "author" | "createdAt">) {
  const badge = contributorBadge(author.approvedContributions)
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <CircleUserRound
        className="size-9 shrink-0 text-action"
        strokeWidth={1.25}
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 text-base font-semibold text-primary">
          {author.name}
          {badge ? (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-action">
              <BadgeCheck className="size-4" aria-hidden="true" />
              {badge}
            </span>
          ) : null}
        </p>
        <time
          dateTime={createdAt}
          className="block text-sm text-muted-foreground"
          suppressHydrationWarning
        >
          {timeAgo(createdAt)}
        </time>
      </div>
    </div>
  )
}
