import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { GUIDE_QUICK_LINKS } from "@/constants/hospital-guide.constant"

export function GuideQuickContactsSection() {
  return (
    <section
      aria-labelledby="guide-contacts-heading"
      className="border-t border-border py-10"
    >
      <div className="container space-y-5">
        <h2
          id="guide-contacts-heading"
          className="text-2xl font-bold text-primary sm:text-3xl"
        >
          আরও দরকারি তথ্য
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {GUIDE_QUICK_LINKS.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="group flex h-full flex-col gap-1.5 rounded-xl border border-border bg-background p-5 transition-colors hover:border-action/50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span className="text-lg font-semibold text-primary sm:text-xl">
                  {item.title}
                </span>
                <span className="text-base text-muted-foreground">
                  {item.description}
                </span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-base font-semibold text-action">
                  {item.ctaLabel}
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
