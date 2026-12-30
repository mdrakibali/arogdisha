import Link from "next/link"
import { ChevronRight, Phone } from "lucide-react"
import type { AssistantMatch } from "@arogdisha/contracts"

import { LinkButton } from "@/components/shared/link-button"
import { phoneHref } from "@/lib/public-display"
import { searchResultHref } from "@/lib/search-result-href"

/** Listed places or tests, with a call button where a number is known. */
export function MatchList({
  matches,
}: {
  readonly matches: readonly AssistantMatch[]
}) {
  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {matches.map((item) => (
        <li
          key={item.id}
          className="flex items-center gap-2 rounded-xl border border-border bg-background pr-3 transition-colors hover:border-action/50"
        >
          <Link
            href={searchResultHref(item)}
            className="flex min-h-16 min-w-0 flex-1 items-center justify-between gap-3 rounded-xl px-4 py-2.5 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span className="min-w-0">
              <span className="block text-base font-semibold text-primary sm:text-lg">
                {item.title}
              </span>
              {item.subtitle ? (
                <span className="block text-sm text-muted-foreground">
                  {item.subtitle}
                </span>
              ) : null}
            </span>
            {item.phone ? null : (
              <ChevronRight
                className="size-5 shrink-0 text-action"
                aria-hidden="true"
              />
            )}
          </Link>
          {item.phone ? (
            <LinkButton
              href={phoneHref(item.phone)}
              variant="action"
              size="lg"
              aria-label={`${item.title}: কল করুন`}
              className="shrink-0 gap-2"
            >
              <Phone className="size-4" aria-hidden="true" />
              কল
            </LinkButton>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
