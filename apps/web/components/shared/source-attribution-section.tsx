import Link from "next/link"

type SourceAttributionSectionProps = {
  readonly headingId: string
  readonly sourceLabel: string
  readonly sourceUrl: string
  readonly freshnessNote?: string
  readonly muted?: boolean
}

export function SourceAttributionSection({
  headingId,
  sourceLabel,
  sourceUrl,
  freshnessNote = "তথ্য সংগ্রহ: ১৬ ডিসেম্বর ২০২৬ · সরাসরি ফোনে বা মাঠপর্যায়ে যাচাই করা হয়নি।",
  muted = true,
}: SourceAttributionSectionProps) {
  return (
    <section
      aria-labelledby={headingId}
      className={muted ? "bg-muted py-6" : "py-8"}
    >
      <div className="container space-y-1.5">
        <h2
          id={headingId}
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
          {freshnessNote}
        </p>
      </div>
    </section>
  )
}

