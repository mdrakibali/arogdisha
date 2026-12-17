import Image from "next/image"
import Link from "next/link"
import { ExternalLink } from "lucide-react"

import { FEATURED_HOSPITAL_HIGHLIGHT } from "@/mocks/home.mock"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function HospitalHighlightSection() {
  const hospital = FEATURED_HOSPITAL_HIGHLIGHT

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

        <div className="space-y-4">
          <p className="text-base font-semibold text-action">
            {hospital.eyebrow}
          </p>
          <h2
            id="hospital-highlight-heading"
            className="text-2xl font-bold leading-snug text-primary sm:text-3xl lg:text-4xl"
          >
            {hospital.title}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {hospital.description}
          </p>
          <p className="text-sm font-medium text-action sm:text-base">
            {hospital.verificationNote}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <LinkButton href={hospital.detailHref} variant="action" size="lg">
              {hospital.detailLabel}
            </LinkButton>
            <Link
              href={hospital.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-base font-semibold text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span>{hospital.mapsLabel}</span>
              <ExternalLink className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
