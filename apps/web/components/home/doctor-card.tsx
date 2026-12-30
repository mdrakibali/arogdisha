import Link from "next/link"
import type { ReactNode } from "react"
import { Banknote, Clock, MapPin, Phone } from "lucide-react"
import type { DoctorSummary } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { DoctorAvatar } from "@/components/doctors/doctor-avatar"
import { LinkButton } from "@/components/shared/link-button"
import { scheduleLines, todayInDhaka } from "@/lib/chamber-schedule"
import { feeLabel, phoneHref, unavailable } from "@/lib/public-display"

export function HomeDoctorCard({ doctor }: { readonly doctor: DoctorSummary }) {
  const chamber = doctor.mainChamber
  const slots = chamber?.slots ?? []
  const today = todayInDhaka()
  const [todayLine] = scheduleLines(
    slots.filter((slot) => slot.weekday === today),
  )
  const [firstLine] = scheduleLines(slots)
  const phone = phoneHref(chamber?.serialPhone)
  const place = chamber?.name ?? doctor.workplace

  return (
    <article className="group relative flex w-full flex-col rounded-2xl border border-border bg-card transition-colors hover:border-action/50 has-[h3_a:focus-visible]:ring-3 has-[h3_a:focus-visible]:ring-ring">
      <div className="flex items-start gap-3 p-4 pb-3">
        <DoctorAvatar
          name={doctor.fullName}
          imageUrl={doctor.imageUrl}
          imageAlt={doctor.imageAlt}
          className="size-16"
        />
        <div className="min-w-0 space-y-0.5">
          <p className="line-clamp-1 text-sm font-semibold text-action">
            {doctor.specialties.map((item) => item.name).join(", ") ||
              unavailable}
          </p>
          <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-primary">
            <Link
              href={`/doctors/${encodeURIComponent(doctor.slug)}`}
              className="outline-none after:absolute after:inset-0 group-hover:text-action"
            >
              {doctor.fullName}
            </Link>
          </h3>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {doctor.degrees}
          </p>
        </div>
      </div>

      <dl className="flex-1 space-y-2 border-t border-border px-4 py-3 text-sm text-foreground">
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
            <span className="font-semibold text-primary">
              আজ {todayLine.time}
            </span>
          ) : firstLine ? (
            <span className="line-clamp-2">
              {firstLine.days}, {firstLine.time}
            </span>
          ) : (
            <span className="text-muted-foreground">সময় জানা যায়নি</span>
          )}
        </Row>
        {chamber?.visitFeeBdt ? (
          <Row icon={Banknote} term="ভিজিট">
            ভিজিট {feeLabel(chamber.visitFeeBdt)}
          </Row>
        ) : null}
      </dl>

      {phone ? (
        <div className="px-4 pb-4">
          <LinkButton
            href={phone}
            variant="outline"
            size="lg"
            aria-label={`${doctor.fullName}: সিরিয়ালের জন্য কল করুন`}
            className="relative z-10 w-full gap-2 text-primary"
          >
            <Phone className="size-4" aria-hidden="true" />
            সিরিয়াল নিন
          </LinkButton>
        </div>
      ) : null}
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
    <div className="flex items-start gap-2">
      <dt>
        <span className="sr-only">{term}</span>
        <Icon className="mt-0.5 size-4 text-action" aria-hidden="true" />
      </dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  )
}
