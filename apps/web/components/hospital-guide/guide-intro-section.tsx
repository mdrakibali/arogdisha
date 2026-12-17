import Link from "next/link"

interface GuideIntroSectionProps {
  readonly title: string
  readonly subtitle: string
}

export function GuideIntroSection({ title, subtitle }: GuideIntroSectionProps) {
  return (
    <section
      aria-labelledby="hospital-guide-heading"
      className="bg-muted py-9"
    >
      <div className="container space-y-3.5">
        <nav
          aria-label="ব্রেডক্রাম্ব"
          className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            হোম
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/hospitals"
            className="transition-colors hover:text-primary"
          >
            হাসপাতাল
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">ভিজিটর গাইড</span>
        </nav>

        <h1
          id="hospital-guide-heading"
          className="text-3xl font-bold leading-tight text-primary sm:text-4xl lg:text-[2.875rem] lg:leading-[1.4]"
        >
          {title}
        </h1>

        <p className="text-base text-muted-foreground sm:text-xl">
          {subtitle}
        </p>
      </div>
    </section>
  )
}

