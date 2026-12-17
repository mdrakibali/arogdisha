import Link from "next/link"

type BloodBankSourceSectionProps = {
  readonly sourceLabel?: string
  readonly sourceUrl?: string
}

export function BloodBankSourceSection({
  sourceLabel = "DGHS Facility Registry — তিনটি রেজিস্ট্রিভুক্ত নাম, বর্তমান কার্যক্রম নিশ্চিত নয়",
  sourceUrl = "https://hris.mohfw.gov.bd/public/facility-registry",
}: BloodBankSourceSectionProps) {
  return (
    <section
      aria-labelledby="blood-bank-source-heading"
      className="bg-muted py-6"
    >
      <div className="container space-y-1.5">
        <h2
          id="blood-bank-source-heading"
          className="text-xl font-semibold text-primary sm:text-2xl"
        >
          তথ্যের উৎস
        </h2>
        <p className="text-base font-medium">
          <Link
            href={sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="text-action underline-offset-4 hover:underline"
          >
            {sourceLabel}
          </Link>
        </p>
        <p className="text-sm text-muted-foreground sm:text-base">
          তথ্য সংগ্রহ: ১৬ ডিসেম্বর ২০২৬ · সরাসরি ফোনে বা মাঠপর্যায়ে যাচাই করা হয়নি।
        </p>
      </div>
    </section>
  )
}
