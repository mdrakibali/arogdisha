import { Phone } from "lucide-react"
import type { CommunityPost } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { LinkButton } from "@/components/shared/link-button"
import { bloodGroupLabel, dayLabel } from "@/lib/community"
import { phoneHref } from "@/lib/public-display"

/** Group, place and day in the order a donor asks for them. */
export function BloodNeed({
  post: { blood, isResolved },
}: {
  readonly post: CommunityPost
}) {
  if (!blood) return null
  const phone = phoneHref(blood.contactPhone)
  return (
    <div className="flex flex-col gap-3 border-l-4 border-destructive bg-destructive/5 py-3 pr-3 pl-4 sm:flex-row sm:items-center">
      <span className="text-4xl leading-none font-bold text-destructive">
        {bloodGroupLabel(blood.bloodGroup)}
      </span>
      <div className="min-w-0 flex-1 sm:pl-2">
        <p className="text-lg leading-snug font-semibold text-foreground">
          {blood.place}
        </p>
        <p className="text-base text-muted-foreground">
          {dayLabel(blood.neededOn)}, {toBengaliNumber(blood.bags)} ব্যাগ
        </p>
      </div>
      {phone ? (
        <LinkButton
          href={phone}
          variant="action"
          className="gap-2 px-5 text-base"
        >
          <Phone className="size-4" aria-hidden="true" />
          কল করুন
        </LinkButton>
      ) : (
        <p className="text-base font-semibold text-muted-foreground">
          {isResolved ? "রক্ত পাওয়া গেছে" : "তারিখ পার হয়ে গেছে"}
        </p>
      )}
    </div>
  )
}
