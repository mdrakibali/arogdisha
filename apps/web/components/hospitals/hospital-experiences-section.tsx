import Link from "next/link"
import { ArrowRight } from "lucide-react"

import type { HospitalProfileData } from "@/types/hospital.type"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

interface HospitalExperiencesSectionProps {
  readonly hospital: HospitalProfileData
}

export function HospitalExperiencesSection({
  hospital,
}: HospitalExperiencesSectionProps) {
  return (
    <section
      aria-labelledby="hospital-experiences-heading"
      className="bg-muted py-10 md:py-12"
    >
      <div className="container space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1">
            <h2
              id="hospital-experiences-heading"
              className="text-2xl font-bold text-primary sm:text-3xl lg:text-4xl"
            >
              হাসপাতাল নিয়ে মানুষের অভিজ্ঞতা
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              সেবার ভালো-মন্দ, হয়রানি ও ফি সম্পর্কে প্রকাশিত অভিজ্ঞতা পড়ুন।
            </p>
          </div>
          <LinkButton
            href="/experiences"
            variant="action"
            size="lg"
            className="shrink-0 self-start md:self-auto"
          >
            অভিজ্ঞতা লিখুন
          </LinkButton>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {hospital.experienceTopics.map((topic) => (
            <article
              key={topic.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-5"
            >
              <div className="space-y-1.5">
                <h3 className="text-xl font-semibold text-primary sm:text-2xl">
                  {topic.title}
                </h3>
                <p className="text-base text-muted-foreground sm:text-lg">
                  {topic.description}
                </p>
              </div>
              <Link
                href={topic.href}
                className="inline-flex items-center gap-1.5 text-base font-medium text-action hover:underline"
              >
                <span>অভিজ্ঞতা দেখুন</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>

        <div>
          <LinkButton
            href="/experiences"
            variant="outline"
            size="lg"
            className="bg-background"
          >
            সব অভিযোগ ও অভিজ্ঞতা দেখুন
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
