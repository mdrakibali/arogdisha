import Link from "next/link"

type PharmacyDetailIntroProps = {
  readonly name: string
}

export function PharmacyDetailIntro({ name }: PharmacyDetailIntroProps) {
  return (
    <section
      aria-labelledby="pharmacy-detail-heading"
      className="bg-muted py-9"
    >
      <div className="container space-y-3">
        <nav
          aria-label="ব্রেডক্রাম্ব"
          className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
        >
          <Link href="/" className="rounded-sm hover:text-primary">
            হোম
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/pharmacies" className="rounded-sm hover:text-primary">
            ফার্মেসি
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">ফার্মেসির তথ্য</span>
        </nav>

        <h1
          id="pharmacy-detail-heading"
          className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
        >
          {name}
        </h1>
        <p className="text-base text-muted-foreground sm:text-lg">
          ঠিকানা, খোলার সময়, নিবন্ধন ও যোগাযোগ।
        </p>
      </div>
    </section>
  )
}
