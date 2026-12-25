import type { ReactNode } from "react"

import { ContributeHowItWorks } from "@/components/contribute/contribute-how-it-works"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"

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
      <section
        aria-labelledby="contribute-form-heading"
        className="bg-muted py-5 sm:py-9"
      >
        <div className="container space-y-2.5 sm:space-y-3.5">
          <PageBreadcrumb
            items={[
              { label: "হোম", href: "/" },
              { label: "নতুন তথ্য দিন", href: "/contribute" },
              { label: breadcrumbLabel },
            ]}
            backHref="/contribute"
            backLabel="সব ধরন"
          />

          <h1
            id="contribute-form-heading"
            className="text-2xl font-bold leading-snug text-primary sm:text-4xl"
          >
            {title}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-lg">
            {description}
          </p>
        </div>
      </section>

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
