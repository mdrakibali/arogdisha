import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { HOME_EXPERIENCE_TOPICS } from "@/mocks/home.mock"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function CommunityExperiencesSection() {
  return (
    <section
      aria-labelledby="experiences-heading"
      className="bg-muted py-12 md:py-14"
    >
      <div className="container space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <h2
              id="experiences-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              মানুষের অভিজ্ঞতা ও অভিযোগ
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              সেবা নিতে গিয়ে অন্যদের কী অভিজ্ঞতা হয়েছে জানুন। নিজের অভিজ্ঞতাও লিখতে
              পারেন।
            </p>
          </div>

          <LinkButton href="/experiences" variant="action" size="lg">
            অভিজ্ঞতা লিখুন
          </LinkButton>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {HOME_EXPERIENCE_TOPICS.map((topic) => (
            <div
              key={topic.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-5"
            >
              <div className="space-y-1.5">
                <h3 className="text-xl font-semibold text-primary">
                  {topic.title}
                </h3>
                <p className="text-sm text-muted-foreground sm:text-base">
                  {topic.description}
                </p>
              </div>
              <Link
                href={topic.href}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-action hover:underline sm:text-base"
              >
                <span>অভিজ্ঞতা দেখুন</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>

        <div>
          <LinkButton href="/experiences" variant="outline" size="lg">
            সব অভিযোগ ও অভিজ্ঞতা দেখুন
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
