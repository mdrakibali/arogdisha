import type { Metadata } from "next"
import Link from "next/link"

import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

export const metadata: Metadata = {
  title: "কীভাবে কাজ করে | আরোগদিশা",
  description: "আরোগদিশায় তথ্য সংগ্রহ থেকে প্রকাশ ও সংশোধনের ধাপসমূহ।",
}

const PROCESS_STEPS = [
  {
    number: "০১",
    title: "তথ্য সংগ্রহ",
    description:
      "সরকারি রেজিস্ট্রি, প্রতিষ্ঠানের প্রকাশিত তথ্য ও নাগরিকদের জমা দেওয়া উৎস।",
  },
  {
    number: "০২",
    title: "তথ্য যাচাই",
    description: "উৎস, পরিচয়, সময়সূচি ও মূল্য পর্যালোচনা।",
  },
  {
    number: "০৩",
    title: "সহজভাবে প্রকাশ",
    description: "অনুসন্ধান ও ডিরেক্টরিতে তথ্য দেখানো।",
  },
  {
    number: "০৪",
    title: "সংশোধন ও হালনাগাদ",
    description: "ভুল তথ্য সম্পর্কে অনুরোধ পেলে পর্যালোচনা।",
  },
] as const

export default function HowItWorksPage() {
  return (
    <>
      <section aria-labelledby="how-it-works-heading" className="bg-muted py-9">
        <div className="container space-y-3">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">কীভাবে কাজ করে</span>
          </nav>

          <h1
            id="how-it-works-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            আরোগদিশা কীভাবে কাজ করে
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            তথ্য সংগ্রহ থেকে প্রকাশ ও সংশোধনের ধাপ।
          </p>
        </div>
      </section>

      <section aria-labelledby="process-steps-heading" className="py-10">
        <div className="container space-y-6">
          <h2 id="process-steps-heading" className="sr-only">
            তথ্য যাচাই ও প্রকাশের ধাপসমূহ
          </h2>

          <div className="space-y-5">
            {PROCESS_STEPS.map((step) => (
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
              className="w-full text-base font-semibold sm:w-auto sm:px-7 sm:text-lg"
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

