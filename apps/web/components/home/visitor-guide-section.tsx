import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Illustration } from "@/components/shared/illustration"
import { GUIDE_NEEDS } from "@/constants/hospital-guide.constant"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function VisitorGuideSection() {
  return (
    <section
      aria-labelledby="visitor-guide-heading"
      className="overflow-hidden bg-muted pt-10 md:pt-14"
    >
      <div className="container grid items-end gap-x-12 gap-y-6 lg:grid-cols-2">
        <div className="space-y-5 lg:pb-14">
          <div className="space-y-2">
            <h2
              id="visitor-guide-heading"
              className="text-2xl font-bold text-primary sm:text-3xl lg:text-4xl"
            >
              প্রথমবার হাসপাতালে যাচ্ছেন?
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              কোন কাউন্টারের পর কোথায় যাবেন, ছবি দেখে এক ধাপ এক ধাপ করে জেনে নিন।
            </p>
          </div>

          <ul className="grid gap-x-6 border-t border-border sm:grid-cols-2">
            {GUIDE_NEEDS.map((need) => (
              <li key={need.id} className="border-b border-border">
                <Link
                  href={`/hospital-guide?need=${need.id}#route`}
                  className="group flex min-h-14 items-center justify-between gap-3 py-2 text-base font-semibold text-primary transition-colors hover:text-action focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:text-lg"
                >
                  {need.label}
                  <ArrowRight
                    className="size-5 shrink-0 text-action transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>

          <LinkButton href="/hospital-guide" variant="action" size="lg">
            পুরো গাইড দেখুন
          </LinkButton>
        </div>

        <Illustration name="banner-guide" className="h-auto w-full" />
      </div>
    </section>
  )
}
