import type { ReactNode } from "react"
import Link from "next/link"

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
      <section
        aria-labelledby="contribute-form-heading"
        className="bg-muted py-9"
      >
        <div className="container space-y-3.5">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/contribute" className="rounded-sm hover:text-primary">
              নতুন তথ্য দিন
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{breadcrumbLabel}</span>
          </nav>

          <h1
            id="contribute-form-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            {title}
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            {description}
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-border bg-card p-6 lg:col-span-8">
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
