import Link from "next/link"
import { Banknote, CalendarClock, MapPin, Phone, Star } from "lucide-react"
import type { DoctorSummary } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { DoctorAvatar } from "@/components/doctors/doctor-avatar"
import { LinkButton } from "@/components/shared/link-button"
import { VerifiedMark } from "@/components/shared/verified-mark"
import { scheduleLines, todayInDhaka } from "@/lib/chamber-schedule"
import { feeLabel, phoneHref, unavailable } from "@/lib/public-display"

interface DoctorDirectoryCardProps {
  readonly doctor: DoctorSummary
}

export function DoctorDirectoryCard({ doctor }: DoctorDirectoryCardProps) {
  const specialties = doctor.specialties
  const chamber = doctor.mainChamber
  const slots = chamber?.slots ?? []
  const today = todayInDhaka()
  const [todayLine] = scheduleLines(
    slots.filter((slot) => slot.weekday === today),
  )
  const week = scheduleLines(slots)
  const href = `/doctors/${encodeURIComponent(doctor.slug)}`
  const phone = phoneHref(chamber?.serialPhone)
  const place = chamber?.name ?? doctor.workplace
  const reviewCount = doctor.reviewStats?.count ?? 0
  const reviewAverage = doctor.reviewStats?.average ?? null

  return (
    <article className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-xs transition-all hover:border-action/50 hover:shadow-md has-[h3_a:focus-visible]:ring-3 has-[h3_a:focus-visible]:ring-ring sm:p-5 md:flex-row md:items-stretch md:gap-5">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 bg-transparent transition-colors group-hover:bg-action"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-start">
        <DoctorAvatar
          name={doctor.fullName}
          imageUrl={doctor.imageUrl}
          imageAlt={doctor.imageAlt}
          className="size-20 shrink-0 rounded-2xl ring-2 ring-accent sm:size-24"
        />

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {specialties.length ? (
              specialties.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary sm:text-sm"
                >
                  {item.name}
                </span>
              ))
            ) : (
              <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                {unavailable}
              </span>
            )}
            <VerifiedMark status={doctor.verificationStatus} />
            {reviewCount > 0 && reviewAverage !== null ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-status-pending-bg px-2.5 py-0.5 text-xs font-semibold text-foreground sm:text-sm">
                <Star
                  className="size-3.5 fill-amber-500 text-amber-500"
                  aria-hidden="true"
                />
                {toBengaliNumber(reviewAverage.toFixed(1))}
                <span className="font-normal text-muted-foreground">
                  ({toBengaliNumber(reviewCount)})
                </span>
              </span>
            ) : null}
          </div>

          <div className="space-y-0.5">
            <h3 className="text-lg font-bold leading-snug text-primary sm:text-xl">
              <Link
                href={href}
                className="outline-none after:absolute after:inset-0 group-hover:text-action"
              >
                {doctor.fullName}
              </Link>
            </h3>
            <p className="line-clamp-2 text-sm text-muted-foreground sm:text-[0.95rem]">
              {doctor.degrees}
            </p>
          </div>

          <dl className="grid gap-2 rounded-xl border border-border/70 bg-muted/40 p-3 text-sm text-foreground sm:grid-cols-2 sm:gap-x-4">
            <div className="flex items-start gap-2">
              <dt>
                <span className="sr-only">কোথায় বসেন</span>
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
              </dt>
              <dd className="min-w-0">
                <span className="line-clamp-2 font-medium">
                  {place ?? unavailable}
                </span>
                {chamber?.otherChambers ? (
                  <span className="block text-xs text-muted-foreground">
                    আরও {toBengaliNumber(chamber.otherChambers)}টি চেম্বার
                  </span>
                ) : null}
              </dd>
            </div>

            <div className="flex items-start gap-2">
              <dt>
                <span className="sr-only">কখন বসেন</span>
                <CalendarClock
                  className="mt-0.5 size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
              </dt>
              <dd className="min-w-0 space-y-0.5">
                {todayLine ? (
                  <span className="inline-block rounded-md bg-action/10 px-1.5 py-0.5 text-xs font-semibold text-action">
                    আজ {todayLine.time}
                  </span>
                ) : null}
                {week.length ? (
                  week.slice(0, 2).map((line) => (
                    <span
                      key={`${line.days}-${line.time}`}
                      className="block text-xs text-foreground sm:text-sm"
                    >
                      {line.days}, {line.time}
                    </span>
                  ))
                ) : (
                  <span className="block text-xs text-muted-foreground">
                    সময় জানা যায়নি
                  </span>
                )}
              </dd>
            </div>

            <div className="flex items-center gap-2 sm:col-span-2 sm:border-t sm:border-border/60 sm:pt-2">
              <dt>
                <span className="sr-only">ভিজিট</span>
                <Banknote
                  className="size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
              </dt>
              <dd className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm">
                <span
                  className={
                    chamber?.visitFeeBdt
                      ? "font-semibold text-primary"
                      : "text-muted-foreground"
                  }
                >
                  {chamber?.visitFeeBdt
                    ? `ভিজিট ${feeLabel(chamber.visitFeeBdt)}`
                    : "ভিজিট জানা যায়নি"}
                </span>
                {doctor.bmdcRegistration ? (
                  <span className="text-xs text-muted-foreground">
                    BMDC: {doctor.bmdcRegistration}
                  </span>
                ) : null}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="flex shrink-0 gap-2 border-t border-border/70 pt-3 md:w-44 md:flex-col md:justify-center md:border-t-0 md:border-l md:pt-0 md:pl-5">
        {phone ? (
          <LinkButton
            href={phone}
            variant="action"
            size="lg"
            aria-label={`${doctor.fullName}: সিরিয়ালের জন্য কল করুন`}
            className="relative z-10 flex-1 gap-2 rounded-xl px-3 md:flex-none"
          >
            <Phone className="size-4" aria-hidden="true" />
            সিরিয়াল নিন
          </LinkButton>
        ) : null}
        <LinkButton
          href={href}
          variant="outline"
          size="lg"
          aria-label={`${doctor.fullName}: প্রোফাইল দেখুন`}
          className="relative z-10 flex-1 rounded-xl px-3 text-primary md:flex-none"
        >
          প্রোফাইল দেখুন
        </LinkButton>
      </div>
    </article>
  )
}
