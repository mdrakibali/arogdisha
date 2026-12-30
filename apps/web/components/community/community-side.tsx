import Link from "next/link"
import type { CommunityPost } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { LinkButton } from "@/components/shared/link-button"
import { COMMUNITY_RULES } from "@/constants/community.constant"
import { bloodGroupLabel, dayLabel } from "@/lib/community"

const SMALL_LINKS = [
  { label: "আমাদের সম্পর্কে", href: "/about" },
  { label: "প্রাইভেসি", href: "/privacy" },
  { label: "ব্যবহারের শর্ত", href: "/terms" },
  { label: "হেল্প", href: "/help" },
] as const

/** Blood that is needed now comes first: it cannot wait for the feed. */
export function CommunitySide({
  bloodNeeds,
}: {
  readonly bloodNeeds: readonly CommunityPost[]
}) {
  return (
    <aside
      aria-label="জরুরি রক্তের খোঁজ ও নিয়ম"
      className="hidden space-y-4 xl:sticky xl:top-32 xl:block xl:self-start"
    >
      <section
        aria-labelledby="blood-now-heading"
        className="rounded-xl border border-border bg-card"
      >
        <h2
          id="blood-now-heading"
          className="px-4 pt-3.5 pb-2 text-lg font-bold text-primary"
        >
          এখন রক্ত লাগবে
        </h2>
        {bloodNeeds.length ? (
          <ul>
            {bloodNeeds.map(({ id, blood }) =>
              blood ? (
                <li key={id} className="border-t border-border">
                  <Link
                    href={`/community/${id}`}
                    className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <span className="w-11 shrink-0 text-xl font-bold text-destructive">
                      {bloodGroupLabel(blood.bloodGroup)}
                    </span>
                    <span className="min-w-0 text-sm text-muted-foreground">
                      <span className="block truncate text-base font-medium text-foreground">
                        {blood.place}
                      </span>
                      {dayLabel(blood.neededOn)}, {toBengaliNumber(blood.bags)}{" "}
                      ব্যাগ
                    </span>
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
        ) : (
          <p className="px-4 text-base text-muted-foreground">
            এই মুহূর্তে কেউ রক্ত চেয়ে পোস্ট করেননি।
          </p>
        )}
        <div className="border-t border-border p-3">
          <LinkButton
            href="/blood-donation"
            variant="outline"
            className="w-full text-base text-primary"
          >
            রক্তদাতা খুঁজুন
          </LinkButton>
        </div>
      </section>

      <section aria-labelledby="rules-heading" className="space-y-1.5 px-1">
        <h2 id="rules-heading" className="text-base font-bold text-primary">
          লেখার আগে
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
          {COMMUNITY_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>
      <p className="flex flex-wrap gap-x-3 px-1 text-sm text-muted-foreground">
        {SMALL_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="py-1 hover:text-primary hover:underline"
          >
            {link.label}
          </Link>
        ))}
      </p>
    </aside>
  )
}
