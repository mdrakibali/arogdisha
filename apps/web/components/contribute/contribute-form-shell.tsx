import { PageBanner } from "@/components/shared/page-banner"
import type { ReactNode } from "react"

import { ContributeHowItWorks } from "@/components/contribute/contribute-how-it-works"

type ContributeFormShellProps = {
  readonly breadcrumbLabel: string
  readonly title: string
  readonly description: string
  readonly steps?: readonly string[]
  readonly children: ReactNode
}

export function ContributeFormShell({
  breadcrumbLabel,
  title,
  description,
  steps,
  children,
}: ContributeFormShellProps) {
  return (
    <div className="bg-background">
      <PageBanner
        headingId="contribute-form-heading"
        title={title}
        description={description}
        breadcrumbs={[
          { label: "হোম", href: "/" },
          { label: "নতুন তথ্য দিন", href: "/contribute" },
          { label: breadcrumbLabel },
        ]}
        illustration="banner-contribute"
        compact
      />

      <section className="py-5 sm:py-10">
        <div className="container grid items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="rounded-lg border border-border bg-card p-4 sm:rounded-xl sm:p-6 lg:col-span-8">
            {children}
          </div>

          <div className="lg:col-span-4">
            <ContributeHowItWorks steps={steps} />
          </div>
        </div>
      </section>
    </div>
  )
}
