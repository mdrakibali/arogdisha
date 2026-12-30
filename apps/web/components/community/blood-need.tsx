import { CalendarDays, MapPin, Phone } from "lucide-react"
import type { CommunityPost } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { LinkButton } from "@/components/shared/link-button"
import { bloodGroupLabel, dayLabel } from "@/lib/community"
import { phoneHref } from "@/lib/public-display"

export function BloodNeed({ post }: { readonly post: CommunityPost }) {
  const { blood } = post
  if (!blood) return null
  const phone = phoneHref(blood.contactPhone)
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-destructive/5 p-3.5 sm:flex-row sm:items-center">
      <p className="flex items-center gap-3 sm:flex-col sm:gap-0">
        <span className="text-3xl font-bold leading-tight text-destructive">
          {bloodGroupLabel(blood.bloodGroup)}
        </span>
        <span className="text-sm font-medium text-foreground">
          {toBengaliNumber(blood.bags)} ব্যাগ
        </span>
      </p>
      <ul className="min-w-0 flex-1 space-y-1 text-base text-foreground sm:border-l sm:border-destructive/20 sm:pl-4">
        <li className="flex items-start gap-2">
          <MapPin
            className="mt-1 size-4 shrink-0 text-destructive"
            aria-hidden="true"
          />
          {blood.place}
        </li>
        <li className="flex items-start gap-2">
          <CalendarDays
            className="mt-1 size-4 shrink-0 text-destructive"
            aria-hidden="true"
          />
          {dayLabel(blood.neededOn)} লাগবে
        </li>
      </ul>
      {phone ? (
        <LinkButton
          href={phone}
          variant="action"
          size="lg"
          className="gap-2 rounded-lg px-5"
        >
          <Phone className="size-4" aria-hidden="true" />
          রক্ত দিতে কল করুন
        </LinkButton>
      ) : (
        <p className="text-sm font-semibold text-muted-foreground">
          {post.isResolved ? "রক্ত পাওয়া গেছে" : "তারিখ পার হয়ে গেছে"}
        </p>
      )}
    </div>
  )
}
