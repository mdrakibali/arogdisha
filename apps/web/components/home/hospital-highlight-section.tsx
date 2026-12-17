import { Building2, ExternalLink } from "lucide-react"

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
        <div
          aria-hidden="true"
          className="flex min-h-64 flex-col justify-between rounded-2xl border border-border bg-muted p-6 sm:min-h-80 sm:p-8"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
              <Building2 className="size-6" />
            </span>
            <span className="rounded-full bg-background px-3 py-1 text-xs font-medium text-primary">
              ঠাকুরগাঁও সদর
            </span>
          </div>
          <div className="space-y-2 pt-8">
            <p className="text-lg font-semibold text-primary">
              বহির্বিভাগ, ভর্তি ও জরুরি সেবার তথ্য
            </p>
            <p className="text-sm text-muted-foreground">
              প্রকাশিত তথ্য ও দিকনির্দেশনা দেখে হাসপাতালের সেবার প্রস্তুতি নিন।
            </p>
          </div>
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
            <a
              href={hospital.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-base font-semibold text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span>{hospital.mapsLabel}</span>
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

