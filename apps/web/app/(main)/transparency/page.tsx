import type { Metadata } from "next"
import Link from "next/link"

import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

export const metadata: Metadata = {
  title: "তথ্যের উৎস ও স্বচ্ছতা | আরোগদিশা",
  description: "আরোগদিশায় কোন তথ্য কোথা থেকে আসে এবং তার সীমাবদ্ধতা কী।",
}

const SOURCE_ITEMS = [
  {
    id: "dghs",
    title: "DGHS Facility Registry",
    description: "প্রতিষ্ঠানের পরিচয় ও প্রকাশিত রেজিস্ট্রি তথ্য।",
    status: "তথ্যভেদে যাচাই ও হালনাগাদের অবস্থা আলাদা।",
  },
  {
    id: "facility-published",
    title: "প্রতিষ্ঠানের প্রকাশিত তথ্য",
    description: "যোগাযোগ, বিভাগ, সেবার সময় ও মূল্য তালিকা।",
    status: "তথ্যভেদে যাচাই ও হালনাগাদের অবস্থা আলাদা।",
  },
  {
    id: "citizen-contribution",
    title: "নাগরিকদের অবদান",
    description: "উৎসসহ সংশোধনের অনুরোধ; পর্যালোচনার পরে প্রকাশ।",
    status: "তথ্যভেদে যাচাই ও হালনাগাদের অবস্থা আলাদা।",
  },
] as const

const VERIFICATION_STATUSES = [
  {
    label: "যাচাইকৃত",
    tone: "bg-accent text-primary",
    description: "উপলব্ধ উৎসের সঙ্গে মিলিয়ে দেখা হয়েছে।",
  },
  {
    label: "যাচাইাধীন",
    tone: "bg-muted text-foreground",
    description: "পর্যালোচনা বাকি; সরাসরি নিশ্চিত করুন।",
  },
  {
    label: "হালনাগাদ প্রয়োজন",
    tone: "bg-destructive/10 text-destructive",
    description: "তথ্য পুরোনো হতে পারে।",
  },
] as const

export default function TransparencyPage() {
  return (
    <>
      <section aria-labelledby="transparency-heading" className="bg-muted py-9">
        <div className="container space-y-3">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">তথ্যের স্বচ্ছতা</span>
          </nav>

          <h1
            id="transparency-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            তথ্যের উৎস ও স্বচ্ছতা
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            কোন তথ্য কোথা থেকে আসে এবং তার সীমাবদ্ধতা কী।
          </p>
        </div>
      </section>

      <section aria-labelledby="primary-sources-heading" className="py-10">
        <div className="container space-y-6">
          <div className="space-y-1.5">
            <h2
              id="primary-sources-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              তথ্যের প্রধান উৎস
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              উৎস থাকলেই তথ্য বর্তমান বা সম্পূর্ণ হওয়ার নিশ্চয়তা নয়।
            </p>
          </div>

          <div className="space-y-5">
            {SOURCE_ITEMS.map((item) => (
              <article
                key={item.id}
                className="space-y-2 rounded-xl border border-border bg-card p-6"
              >
                <h3 className="text-xl font-bold text-primary sm:text-2xl">
                  {item.title}
                </h3>
                <p className="text-base text-foreground sm:text-lg">
                  {item.description}
                </p>
                <p className="text-sm text-muted-foreground sm:text-base">
                  {item.status}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="verification-policy-heading"
        className="bg-muted py-10"
      >
        <div className="container space-y-5">
          <h2
            id="verification-policy-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            তথ্যের অবস্থা কী বোঝায়?
          </h2>

          <div className="space-y-4">
            {VERIFICATION_STATUSES.map((status) => (
              <div
                key={status.label}
                className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5"
              >
                <Badge
                  variant="secondary"
                  className={`h-9 w-fit min-w-[200px] justify-center rounded-md text-sm font-semibold ${status.tone}`}
                >
                  {status.label}
                </Badge>
                <p className="text-base text-foreground sm:text-lg">
                  {status.description}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Button
              variant="action"
              size="lg"
              className="w-full text-base font-semibold sm:w-auto sm:px-7 sm:text-lg"
              render={<Link href="/contribute" />}
            >
              তথ্য সংশোধন করুন
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}

