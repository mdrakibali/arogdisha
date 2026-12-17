import Link from "next/link"

type AmbulanceDetailIntroProps = {
  readonly title: string
}

export function AmbulanceDetailIntro({ title }: AmbulanceDetailIntroProps) {
  return (
    <section
      aria-labelledby="ambulance-detail-heading"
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
          <Link href="/ambulances" className="rounded-sm hover:text-primary">
            অ্যাম্বুলেন্স
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">অ্যাম্বুলেন্স সেবার তথ্য</span>
        </nav>

        <h1
          id="ambulance-detail-heading"
          className="text-3xl font-bold leading-tight text-primary sm:text-[46px]"
        >
          {title}
        </h1>
        <p className="text-base text-muted-foreground sm:text-xl">
          যোগাযোগ, সেবার এলাকা, গাড়ির ধরন ও প্রকাশিত ভাড়া।
        </p>
      </div>
    </section>
  )
}

