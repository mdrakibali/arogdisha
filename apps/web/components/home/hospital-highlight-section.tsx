import Image from "next/image"
import Link from "next/link"
import { ExternalLink } from "lucide-react"

import type { HospitalDetail } from "@arogdisha/contracts"
import { freshnessLabel, unavailable } from "@/lib/public-display"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function HospitalHighlightSection({
  hospital,
}: {
  hospital: HospitalDetail
}) {
  const mapsUrl = buildGoogleMapsDirectionsUrl(hospital.location?.googleMapsUrl)
  return (
    <section
      aria-labelledby="hospital-highlight-heading"
      className="bg-background py-12 md:py-16"
    >
      <div className="container grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="relative aspect-[560/340] w-full overflow-hidden rounded-2xl border border-border bg-muted">
          <Image
            src="/images/home/hospital-highlight.png"
            alt="হাসপাতাল ভবনের প্রতীকী ছবি"
            fill
            sizes="(max-width: 1024px) 100vw, 560px"
            className="object-cover"
          />
          <span className="absolute right-3 bottom-3 rounded-md bg-background/90 px-2.5 py-1 text-xs font-medium text-muted-foreground backdrop-blur-xs">
            প্রতীকী ছবি
          </span>
        </div>

        <div className="min-w-0 space-y-4">
          <p className="text-base font-semibold text-action">হাসপাতালের তথ্য</p>
          <h2
            id="hospital-highlight-heading"
            className="text-2xl font-bold leading-snug text-primary sm:text-3xl lg:text-4xl"
          >
            {hospital.name}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {hospital.overview ?? unavailable}
          </p>
          <p className="text-sm font-medium text-action sm:text-base">
            {freshnessLabel(hospital.lastVerifiedAt, hospital.isStale)}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <LinkButton href="/hospitals" variant="action" size="lg">
              হাসপাতালের বিস্তারিত
            </LinkButton>
            {mapsUrl ? (
              <Link
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-base font-semibold text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span>Google Maps-এ যাওয়ার পথ</span>
                <ExternalLink className="size-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
