import Link from "next/link"

import type { HospitalDetail } from "@arogdisha/contracts"
import {
  externalHttpUrl,
  freshnessLabel,
  unavailable,
} from "@/lib/public-display"
import { Button } from "@arogdisha/ui/components/ui/button"

interface HospitalFeedbackSectionProps {
  hospital: HospitalDetail
}

export function HospitalFeedbackSection({
  hospital,
}: HospitalFeedbackSectionProps) {
  const sourceUrl = externalHttpUrl(hospital.sourceUrl)
  return (
    <section
      id="feedback"
      aria-labelledby="hospital-feedback-heading"
      className="scroll-mt-24 bg-background py-12"
    >
      <div className="container space-y-6">
        <div className="space-y-1.5">
          <h2
            id="hospital-feedback-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            তথ্য সংশোধন ও উৎস
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            প্রকাশিত তথ্যে কোনো ভুল বা পরিবর্তন থাকলে Google দিয়ে লগইন করে সংশোধনের
            অনুরোধ জানান।
          </p>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h3 className="text-xl font-semibold text-primary sm:text-2xl">
              ভুল তথ্য সংশোধন করুন
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              প্রকাশিত তথ্যের উৎস বা সংশোধনের প্রমাণসহ অনুরোধ পাঠান।
            </p>
          </div>
          <div className="shrink-0">
            <Button
              variant="outline"
              size="lg"
              className="text-primary"
              render={
                <Link
                  href={`/corrections?type=hospital&slug=${encodeURIComponent(hospital.slug)}`}
                />
              }
            >
              সংশোধনের অনুরোধ
            </Button>
          </div>
        </div>

        <div className="space-y-2 rounded-xl border border-border bg-muted p-5">
          <h3 className="text-xl font-bold text-primary sm:text-2xl">
            তথ্যের উৎস ও সীমাবদ্ধতা
          </h3>
          <p className="text-base font-medium text-action sm:text-lg">
            {hospital.sourceName ?? unavailable}
          </p>
          {sourceUrl ? (
            <p className="break-all text-sm text-muted-foreground sm:text-base">
              <Link
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                {sourceUrl}
              </Link>
            </p>
          ) : null}
          {hospital.lastVerifiedAt ? (
            <p className="text-sm text-muted-foreground sm:text-base">
              {freshnessLabel(hospital.lastVerifiedAt, hospital.isStale)}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
