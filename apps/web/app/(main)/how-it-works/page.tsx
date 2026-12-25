import { PageBanner } from "@/components/shared/page-banner"
import type { Metadata } from "next"
import Link from "next/link"

import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

export const metadata: Metadata = {
  title: "কীভাবে কাজ করে | আরোগদিশা",
  description: "আরোগদিশায় তথ্য সংগ্রহ থেকে প্রকাশ ও সংশোধনের ধাপসমূহ।",
}

import { HOW_IT_WORKS_STEPS } from "@/constants/pages.constant"

export default function HowItWorksPage() {
  return (
    <>
      <PageBanner
        headingId="how-it-works-heading"
        title="আরোগদিশা কীভাবে কাজ করে"
        description="তথ্য সংগ্রহ থেকে প্রকাশ ও সংশোধনের ধাপ।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "কীভাবে কাজ করে" }]}
        illustration="banner-contribute"
      />

      <section aria-labelledby="process-steps-heading" className="py-10">
        <div className="container space-y-6">
          <h2 id="process-steps-heading" className="sr-only">
            তথ্য যাচাই ও প্রকাশের ধাপসমূহ
          </h2>

          <div className="space-y-5">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <article
                key={step.number}
                className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-start"
              >
                <Badge
                  variant="secondary"
                  className="h-9 min-w-[70px] justify-center rounded-md bg-accent text-base font-bold text-primary"
                >
                  {step.number}
                </Badge>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-bold text-primary sm:text-2xl">
                    {step.title}
                  </h3>
                  <p className="text-base text-muted-foreground sm:text-lg">
                    {step.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="pt-2">
            <Button
              variant="action"
              size="lg"
              className="w-full text-sm font-semibold sm:w-auto sm:px-7 sm:text-base"
              render={<Link href="/transparency" />}
            >
              তথ্যের স্বচ্ছতা দেখুন
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
