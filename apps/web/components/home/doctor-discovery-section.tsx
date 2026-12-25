import Link from "next/link"
import { MapPin } from "lucide-react"

import type { DoctorSummary } from "@arogdisha/contracts"
import { DoctorAvatar } from "@/components/doctors/doctor-avatar"
import { CardSlider } from "@/components/shared/card-slider"
import { LinkButton } from "@/components/shared/link-button"
import { unavailable } from "@/lib/public-display"

type DoctorDiscoverySectionProps = {
  readonly doctors: readonly DoctorSummary[]
  /** Set when the list holds the doctors who sit today. */
  readonly todayLabel: string | null
}

export function DoctorDiscoverySection({
  doctors,
  todayLabel,
}: DoctorDiscoverySectionProps) {
  return (
    <section
      aria-labelledby="doctor-discovery-heading"
      className="bg-background py-7 sm:py-12"
    >
      <CardSlider
        headingId="doctor-discovery-heading"
        title={
          todayLabel ? `আজ ${todayLabel} যাঁরা বসেন` : "ঠাকুরগাঁওয়ের ডাক্তার খুঁজুন"
        }
        description="প্রকাশিত সময়সূচি থেকে নেওয়া। যাওয়ার আগে ফোন করে সময় জেনে নিন।"
        action={
          <LinkButton
            href={todayLabel ? "/doctors?day=today" : "/doctors"}
            variant="outline"
            size="lg"
          >
            {todayLabel ? "আজকের সবাই" : "সব ডাক্তার"}
          </LinkButton>
        }
      >
        {doctors.map((doctor) => (
          <article
            key={doctor.id}
            className="group relative flex w-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-action/50 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring"
          >
            <div className="flex items-center gap-3">
              <DoctorAvatar
                name={doctor.fullName}
                imageUrl={doctor.imageUrl}
                imageAlt={doctor.imageAlt}
                className="size-14"
              />
              <p className="line-clamp-2 min-w-0 text-sm font-semibold text-action">
                {doctor.specialties.map((item) => item.name).join(", ") ||
                  unavailable}
              </p>
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-semibold leading-snug text-primary">
                <Link
                  href={`/doctors/${encodeURIComponent(doctor.slug)}`}
                  className="outline-none after:absolute after:inset-0 group-hover:text-action"
                >
                  {doctor.fullName}
                </Link>
              </h3>
              <p className="line-clamp-2 text-sm text-foreground">
                {doctor.degrees}
              </p>
            </div>
            <p className="mt-auto flex items-start gap-1.5 border-t border-border pt-3 text-sm text-muted-foreground">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-action"
                aria-hidden="true"
              />
              <span className="line-clamp-2">
                {doctor.workplace ?? unavailable}
              </span>
            </p>
          </article>
        ))}
      </CardSlider>
    </section>
  )
}
