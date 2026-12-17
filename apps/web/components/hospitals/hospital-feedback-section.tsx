import Link from "next/link"

import type { HospitalProfileData } from "@/types/hospital.type"
import { Button } from "@arogdisha/ui/components/ui/button"

interface HospitalFeedbackSectionProps {
  readonly hospital: HospitalProfileData
}

export function HospitalFeedbackSection({
  hospital,
}: HospitalFeedbackSectionProps) {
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
            মতামত ও তথ্য সংশোধন
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            আপনার অভিজ্ঞতা বা তথ্যের ভুল সম্পর্কে জানাতে Google দিয়ে প্রবেশ করুন।
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background p-5">
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-primary sm:text-2xl">
                সেবার অভিজ্ঞতা জানান
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                ব্যক্তিগত চিকিৎসা তথ্য বা যাচাইহীন অভিযোগ প্রকাশ করবেন না। প্রাথমিক
                পর্যায়ে মতামত ব্যক্তিগতভাবে পর্যালোচনা করা হবে।
              </p>
            </div>
            <div>
              <Button
                variant="action"
                size="lg"
                render={<Link href="/complaints" />}
              >
                মতামত দিন
              </Button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background p-5">
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-primary sm:text-2xl">
                ভুল তথ্য সংশোধন করুন
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                প্রকাশিত তথ্যের উৎস বা সংশোধনের প্রমাণসহ অনুরোধ পাঠান।
              </p>
            </div>
            <div>
              <Button
                variant="outline"
                size="lg"
                className="text-primary"
                render={
                  <Link
                    href={`/corrections?type=hospital&name=${encodeURIComponent(hospital.name)}`}
                  />
                }
              >
                সংশোধনের অনুরোধ
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-2 rounded-xl border border-border bg-muted p-5">
          <h3 className="text-xl font-bold text-primary sm:text-2xl">
            তথ্যের উৎস ও সীমাবদ্ধতা
          </h3>
          <p className="text-base font-medium text-action sm:text-lg">
            {hospital.sourceRegistryName}
          </p>
          <p className="break-all text-sm text-muted-foreground sm:text-base">
            <Link
              href={hospital.sourceRegistryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              {hospital.sourceRegistryUrl}
            </Link>
          </p>
          <p className="text-sm text-muted-foreground sm:text-base">
            {hospital.sourceDisclosureNote}
          </p>
        </div>
      </div>
    </section>
  )
}
