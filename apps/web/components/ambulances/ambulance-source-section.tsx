import Link from "next/link"

type AmbulanceSourceSectionProps = {
  readonly sourceLabel?: string
  readonly sourceUrl?: string
}

export function AmbulanceSourceSection({
  sourceLabel = "DGHS Facility Registry এবং জাতীয় জরুরি সেবা — অ্যাম্বুলেন্সের প্রাপ্যতা বা ভাড়া নিশ্চিত নয়",
  sourceUrl = "https://hris.mohfw.gov.bd/public/facility-registry/facilities/1681/profile?tab=detailed-information",
}: AmbulanceSourceSectionProps) {
  return (
    <section
      aria-labelledby="ambulance-source-heading"
      className="bg-muted py-6"
    >
      <div className="container space-y-1.5">
        <h2
          id="ambulance-source-heading"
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
