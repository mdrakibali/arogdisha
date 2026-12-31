import { CalendarDays, Droplets, MapPin, Phone } from "lucide-react"
import type { CommunityPost } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { LinkButton } from "@/components/shared/link-button"
import { bloodGroupLabel, bloodUrgencyLabel, dayLabel } from "@/lib/community"
import { phoneHref } from "@/lib/public-display"

/** Group, place, day, bags, upazila, and visible contact number for donors. */
export function BloodNeed({
  post: { blood, isResolved, upazilaName },
}: {
  readonly post: CommunityPost
}) {
  if (!blood) return null
  const phone = phoneHref(blood.contactPhone)
  const urgency =
    !isResolved && phone ? bloodUrgencyLabel(blood.neededOn) : null
  return (
    <div className="space-y-3 rounded-xl border border-destructive/25 bg-destructive/5 p-3.5 sm:p-4">
      {urgency ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive px-2.5 py-0.5 text-xs font-semibold text-white">
          <Droplets className="size-3.5" aria-hidden="true" />
          {urgency}
        </span>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <span className="inline-flex h-14 min-w-14 shrink-0 items-center justify-center self-start rounded-2xl bg-gradient-to-br from-destructive to-destructive/80 px-2.5 text-2xl font-bold text-white shadow-sm">
          <span className="sr-only">রক্তের গ্রুপ </span>
          {bloodGroupLabel(blood.bloodGroup)}
        </span>

        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="flex items-start gap-2 text-base font-bold text-foreground sm:text-lg">
            <MapPin
              className="mt-0.5 size-4 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <span>
              {blood.place}
              {upazilaName ? (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  · {upazilaName}
                </span>
              ) : null}
            </span>
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground sm:text-base">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4 text-action" aria-hidden="true" />
              কবে লাগবে: <strong>{dayLabel(blood.neededOn)}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Droplets
                className="size-4 text-destructive"
                aria-hidden="true"
              />
              পরিমাণ: <strong>{toBengaliNumber(blood.bags)} ব্যাগ</strong>
            </span>
          </div>

          {blood.contactPhone ? (
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary sm:text-base">
              <Phone className="size-4 text-action" aria-hidden="true" />
              যোগাযোগ:{" "}
              <span className="tracking-wide">{blood.contactPhone}</span>
            </p>
          ) : null}
        </div>

        <div className="relative z-10 shrink-0 sm:self-center">
          {phone ? (
            <LinkButton
              href={phone}
              variant="action"
              size="lg"
              className="w-full gap-2 rounded-xl px-5 text-base sm:w-auto"
            >
              <Phone className="size-4" aria-hidden="true" />
              কল করুন
            </LinkButton>
          ) : (
            <p className="rounded-lg bg-background px-3 py-1.5 text-center text-sm font-semibold text-muted-foreground">
              {isResolved ? "রক্ত পাওয়া গেছে" : "তারিখ পার হয়ে গেছে"}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
