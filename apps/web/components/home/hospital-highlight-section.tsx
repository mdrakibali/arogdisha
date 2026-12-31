import Link from "next/link"
import { Navigation } from "lucide-react"

import type { HospitalDetail } from "@arogdisha/contracts"
import { LinkButton } from "@/components/shared/link-button"
import { HospitalPhoto } from "@/components/hospitals/hospital-photo"
import { freshnessLabel, unavailable } from "@/lib/public-display"
import { directionsLink } from "@/lib/directions-link"

export function HospitalHighlightSection({
  hospital,
}: {
  hospital: HospitalDetail
}) {
  const directions = directionsLink({
    ...hospital.location,
    slug: hospital.slug,
  })
  return (
    <section
      data-tour="hospital-highlight"
      aria-labelledby="hospital-highlight-heading"
      className="bg-background py-12 md:py-16"
    >
      <div className="container grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <HospitalPhoto
          hospital={hospital}
          className="aspect-[560/340] rounded-2xl"
          sizes="(max-width: 1024px) 100vw, 560px"
        />

        <div className="min-w-0 space-y-4">
          <h2
            id="hospital-highlight-heading"
            className="text-2xl font-bold leading-snug text-primary sm:text-3xl lg:text-4xl"
          >
            {hospital.name}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {hospital.overview ?? unavailable}
          </p>
          {hospital.lastVerifiedAt ? (
            <p className="text-sm font-medium text-action sm:text-base">
              {freshnessLabel(hospital.lastVerifiedAt, hospital.isStale)}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3 pt-2">
            <LinkButton href="/hospitals" variant="action" size="lg">
              হাসপাতালের বিস্তারিত
            </LinkButton>
            {directions ? (
              <Link
                {...directions}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-base font-semibold text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span>যাওয়ার পথ</span>
                <Navigation className="size-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
