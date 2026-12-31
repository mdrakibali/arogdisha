import Link from "next/link"
import type { ReactNode } from "react"
import { Banknote, Clock, MapPin, Phone, Star } from "lucide-react"
import type { DoctorSummary } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { DoctorAvatar } from "@/components/doctors/doctor-avatar"
import { LinkButton } from "@/components/shared/link-button"
import { VerifiedMark } from "@/components/shared/verified-mark"
import { scheduleLines, todayInDhaka } from "@/lib/chamber-schedule"
import { feeLabel, phoneHref, unavailable } from "@/lib/public-display"

export function HomeDoctorCard({ doctor }: { readonly doctor: DoctorSummary }) {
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

  return (
    <article className="group relative flex w-full flex-col rounded-2xl border border-border bg-card transition-colors hover:border-action/50 has-[h3_a:focus-visible]:ring-3 has-[h3_a:focus-visible]:ring-ring">
      <div className="flex items-start gap-3 p-5 pb-4">
        <DoctorAvatar
          name={doctor.fullName}
          imageUrl={doctor.imageUrl}
          imageAlt={doctor.imageAlt}
          className="size-20"
        />
        <div className="min-w-0 space-y-0.5">
          <p className="line-clamp-1 text-base font-semibold text-action">
            {doctor.specialties.map((item) => item.name).join(", ") ||
              unavailable}
          </p>
          <h3 className="line-clamp-2 text-xl font-semibold leading-snug text-primary">
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 group-hover:text-action"
            >
              {doctor.fullName}
            </Link>
          </h3>
          <p className="line-clamp-2 text-base text-muted-foreground">
            {doctor.degrees}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <VerifiedMark status={doctor.verificationStatus} />
            {doctor.reviewStats &&
            doctor.reviewStats.count > 0 &&
            doctor.reviewStats.average !== null ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-status-pending-bg px-2 py-0.5 text-xs font-semibold text-foreground">
                <Star
                  className="size-3.5 fill-amber-500 text-amber-500"
                  aria-hidden="true"
                />
                {toBengaliNumber(doctor.reviewStats.average.toFixed(1))} (
                {toBengaliNumber(doctor.reviewStats.count)})
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <dl className="flex-1 space-y-2.5 border-t border-border px-5 py-4 text-base text-foreground">
        <Row icon={MapPin} term="কোথায় বসেন">
          <span className="line-clamp-2">
            {place ?? unavailable}
            {chamber?.otherChambers ? (
              <span className="text-muted-foreground">
                {" "}
                · আরও {toBengaliNumber(chamber.otherChambers)}টি চেম্বার
              </span>
            ) : null}
          </span>
        </Row>
        <Row icon={Clock} term="কখন বসেন">
          {todayLine ? (
            <span className="block font-semibold text-primary">
              আজ {todayLine.time}
            </span>
          ) : null}
          {week.length ? (
            week.slice(0, 2).map((line) => (
              <span key={line.time} className="block">
                {line.days}, {line.time}
              </span>
            ))
          ) : (
            <span className="text-muted-foreground">সময় জানা যায়নি</span>
          )}
        </Row>
        <Row icon={Banknote} term="ভিজিট">
          {chamber?.visitFeeBdt ? (
            `ভিজিট ${feeLabel(chamber.visitFeeBdt)}`
          ) : (
            <span className="text-muted-foreground">ভিজিট জানা যায়নি</span>
          )}
        </Row>
      </dl>

      <div className="flex gap-2 px-5 pb-5">
        {phone ? (
          <LinkButton
            href={phone}
            variant="action"
            size="lg"
            aria-label={`${doctor.fullName}: সিরিয়ালের জন্য কল করুন`}
            className="relative z-10 flex-1 gap-2 px-3"
          >
            <Phone className="size-4" aria-hidden="true" />
            সিরিয়াল নিন
          </LinkButton>
        ) : null}
        <LinkButton
          href={href}
          variant="outline"
          size="lg"
          aria-label={`${doctor.fullName}: বিস্তারিত`}
          className="relative z-10 flex-1 px-3 text-primary"
        >
          বিস্তারিত
        </LinkButton>
      </div>
    </article>
  )
}

function Row({
  icon: Icon,
  term,
  children,
}: {
  readonly icon: typeof MapPin
  readonly term: string
  readonly children: ReactNode
}) {
  return (
    <div className="flex items-start gap-2.5">
      <dt>
        <span className="sr-only">{term}</span>
        <Icon className="mt-1 size-4 text-action" aria-hidden="true" />
      </dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  )
}
