import Link from "next/link"

type BloodBankDetailIntroProps = {
  readonly name: string
}

export function BloodBankDetailIntro({ name }: BloodBankDetailIntroProps) {
  return (
    <section
      aria-labelledby="blood-bank-detail-heading"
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
          <Link href="/blood-banks" className="rounded-sm hover:text-primary">
            ব্লাড ব্যাংক
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">ব্লাড ব্যাংকের বিস্তারিত</span>
        </nav>

        <h1
          id="blood-bank-detail-heading"
          className="text-3xl font-bold leading-tight text-primary sm:text-[46px]"
        >
          {name}
        </h1>
        <p className="text-base text-muted-foreground sm:text-xl">
          রক্ত পরিসঞ্চালন কেন্দ্রের প্রকাশিত যোগাযোগ ও সেবার তথ্য।
        </p>
      </div>
    </section>
  )
}

