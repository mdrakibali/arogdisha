import Link from "next/link"
import { ArrowRight, ClipboardList } from "lucide-react"

import { HOME_VISITOR_GUIDE_LINKS } from "@/mocks/home.mock"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function VisitorGuideSection() {
  return (
    <section
      aria-labelledby="visitor-guide-heading"
      className="bg-background py-12 md:py-16"
    >
      <div className="container grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div
          aria-hidden="true"
          className="flex min-h-64 flex-col justify-between rounded-2xl border border-border bg-muted p-6 sm:min-h-80 sm:p-8"
        >
          <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
            <ClipboardList className="size-6" />
          </span>
          <div className="space-y-2 pt-8">
            <p className="text-lg font-semibold text-primary">
              ভিজিটর চেকলিস্ট ও কাউন্টার গাইড
            </p>
            <p className="text-sm text-muted-foreground">
              টিকিট কাউন্টার, বহির্বিভাগ ও প্রয়োজনীয় কাগজপত্রের প্রাথমিক ধারণা।
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-base font-semibold text-action">
            হাসপাতালে যাওয়ার আগে
          </p>
          <h2
            id="visitor-guide-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            প্রথমবার হাসপাতালে যাচ্ছেন?
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            টিকিট, প্রয়োজনীয় কাগজপত্র ও সেবা নেওয়ার প্রক্রিয়া আগে থেকেই জেনে নিন।
          </p>

          <ul className="divide-y divide-border border-y border-border">
            {HOME_VISITOR_GUIDE_LINKS.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between py-3 text-base font-medium text-foreground transition-colors hover:text-action sm:text-lg"
                >
                  <span>{item.label}</span>
                  <ArrowRight
                    className="size-5 shrink-0 text-action"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <LinkButton href="/hospital-guide" variant="outline" size="lg">
              হাসপাতাল গাইড দেখুন
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  )
}
