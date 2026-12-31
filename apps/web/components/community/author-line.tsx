import type { CommunityPost } from "@arogdisha/contracts"
import { BadgeCheck } from "lucide-react"

import { PersonMark } from "@/components/community/person-mark"
import { contributorBadge, timeAgo } from "@/lib/community"

type AuthorLineProps = Pick<CommunityPost, "author" | "createdAt"> & {
  /** What kind of post it is and for which area. */
  readonly detail: string
}

export function AuthorLine({ author, createdAt, detail }: AuthorLineProps) {
  const badge = contributorBadge(author.approvedContributions)
  return (
    <div className="flex min-w-0 items-center gap-3">
      <PersonMark name={author.name} image={author.imageUrl} />
      <div className="min-w-0 leading-snug">
        <p className="flex flex-wrap items-center gap-x-2 text-base font-semibold text-foreground">
          {author.name}
          {badge ? (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-action">
              <BadgeCheck className="size-4" aria-hidden="true" />
              {badge}
            </span>
          ) : null}
        </p>
        <p className="text-sm text-muted-foreground">
          {detail},{" "}
          <time dateTime={createdAt} suppressHydrationWarning>
            {timeAgo(createdAt)}
          </time>
        </p>
      </div>
    </div>
  )
}
