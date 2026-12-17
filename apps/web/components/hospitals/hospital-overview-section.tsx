import Link from "next/link"
import { ArrowRight } from "lucide-react"

import type { HospitalProfileData } from "@/types/hospital.type"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

interface HospitalOverviewSectionProps {
  readonly hospital: HospitalProfileData
}

export function HospitalOverviewSection({
  hospital,
}: HospitalOverviewSectionProps) {
  return (
    <section
      id="overview"
      aria-labelledby="hospital-overview-heading"
      className="scroll-mt-24 bg-background py-9 md:py-12"
    >
      <div className="container grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <h2
            id="hospital-overview-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            হাসপাতাল সম্পর্কে
          </h2>
          <p className="text-base leading-relaxed text-foreground sm:text-xl">
            {hospital.overviewDescription}
          </p>

          <div className="space-y-3 rounded-xl border border-border bg-muted p-5">
            <h3 className="text-xl font-semibold text-primary">
              সরকারি রেজিস্ট্রির তথ্য
            </h3>
            <dl className="space-y-3">
              <div className="space-y-1">
                <dt className="text-sm font-medium text-muted-foreground">
                  প্রকাশিত ইমেইল
                </dt>
                <dd className="text-base font-semibold text-primary sm:text-lg">
                  <a
                    href={`mailto:${hospital.registryEmail}`}
                    className="break-all hover:underline"
                  >
                    {hospital.registryEmail}
                  </a>
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-sm font-medium text-muted-foreground">
                  নিয়ন্ত্রক সংস্থা
                </dt>
                <dd className="text-base font-semibold text-primary sm:text-lg">
                  {hospital.regulatoryBody}
                </dd>
              </div>
            </dl>
            <p className="text-sm text-muted-foreground">
              {hospital.registrySourceFooter}
            </p>
          </div>
        </div>

        <aside
          aria-labelledby="before-visiting-heading"
          className="space-y-3 rounded-xl border border-border bg-background p-5 lg:col-span-4"
        >
          <h3
            id="before-visiting-heading"
            className="text-2xl font-bold text-primary"
          >
            যাওয়ার আগে জেনে নিন
          </h3>

          <ul className="divide-y divide-border border-t border-border">
            {hospital.quickHelpItems.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between py-3 text-base font-medium text-foreground transition-colors hover:text-action sm:text-lg"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>

          <LinkButton
            href={hospital.guideHref}
            variant="outline"
            size="lg"
            className="w-full"
          >
            ভিজিটর গাইড দেখুন
          </LinkButton>
        </aside>
      </div>
    </section>
  )
}
