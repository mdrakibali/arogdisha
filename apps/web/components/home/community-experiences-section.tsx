import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { HOME_EXPERIENCE_TOPICS } from "@/mocks/home.mock"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function CommunityExperiencesSection() {
  return (
    <section aria-labelledby="experiences-heading" className="bg-muted py-10">
      <div className="container space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <h2
              id="experiences-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              সেবা ও অভিযোগ সহায়তা
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              সেবা নিতে গিয়ে হয়রানি বা অনিয়মের মুখোমুখি হলে গোপনীয়ভাবে অভিযোগ
              জানান এবং সরকারি প্রতিকারের নির্দেশনা জানুন।
            </p>
          </div>

          <LinkButton href="/complaints" variant="action" size="lg">
            গোপনীয় অভিযোগ জানান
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
                <span>গোপনীয়ভাবে জানান</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>

        <div>
          <LinkButton href="/complaint-guidance" variant="outline" size="lg">
            অভিযোগ ও সহায়তা নির্দেশিকা দেখুন
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
