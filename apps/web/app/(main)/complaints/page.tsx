import Link from "next/link"
import { Lock, ShieldCheck } from "lucide-react"

import { ComplaintSubmissionForm } from "@/components/complaints/complaint-submission-form"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export const metadata = {
  title: "গোপনীয় অভিযোগ দাখিল | আরোগদিশা",
  description:
    "ঠাকুরগাঁওয়ের স্বাস্থ্যসেবা সংক্রান্ত অভিযোগ গোপনীয়ভাবে দাখিল করুন। অভিযোগ কখনো জনসম্মুখে প্রকাশ করা হয় না।",
} as const

export default function ComplaintsPage() {
  return (
    <div className="bg-background">
      <section aria-labelledby="complaints-heading" className="bg-muted py-9">
        <div className="container space-y-4">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">গোপনীয় অভিযোগ</span>
          </nav>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <h1
                id="complaints-heading"
                className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
              >
                গোপনীয় অভিযোগ দাখিল
              </h1>
              <p className="text-base text-muted-foreground sm:text-lg">
                সেবা নিতে গিয়ে হয়রানি, অতিরিক্ত ফি বা অনিয়মের মুখোমুখি হলে এখানে
                গোপনীয়ভাবে জানান।
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <LinkButton
                href="/account/complaints"
                variant="outline"
                size="lg"
                className="bg-background text-primary"
              >
                আমার অভিযোগের অবস্থা
              </LinkButton>
              <LinkButton
                href="/complaint-guidance"
                variant="outline"
                size="lg"
                className="bg-background text-primary"
              >
                অভিযোগ নির্দেশিকা
              </LinkButton>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-4">
            <Lock
              className="mt-0.5 size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="space-y-1 text-sm text-foreground sm:text-base">
              <p className="font-semibold text-primary">
                অভিযোগ কখনোই পাবলিক সাইটে প্রকাশ করা হয় না
              </p>
              <p className="text-muted-foreground">
                আপনার দাখিল করা অভিযোগ কেবল সীমিত মডারেশন কিউতে পর্যালোচনা করা হয় এবং
                প্রতিষ্ঠানের পাবলিক রেটিংয়ে যুক্ত হয় না। ব্যক্তিগত চিকিৎসা তথ্য বা
                জাতীয় পরিচয়পত্র (NID) দেবেন না।
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="অভিযোগ জমা দেওয়ার ফর্ম" className="py-10">
        <div className="container space-y-6">
          <ComplaintSubmissionForm />

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck
              className="size-4 shrink-0 text-action"
              aria-hidden="true"
            />
            <span>
              সরকারি বা প্রাতিষ্ঠানিক প্রতিকারের জন্য{" "}
              <Link
                href="/complaint-guidance"
                className="font-medium text-action underline-offset-4 hover:underline"
              >
                সরকারি অভিযোগ নির্দেশিকা
              </Link>{" "}
              দেখুন।
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}
