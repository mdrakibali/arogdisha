import Link from "next/link"

type SourceAttributionSectionProps = {
  readonly headingId: string
  readonly sourceLabel: string
  readonly sourceUrl?: string
  readonly freshnessNote?: string
  readonly muted?: boolean
}

export function SourceAttributionSection({
  headingId,
  sourceLabel,
  sourceUrl,
  freshnessNote,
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
          {sourceUrl ? (
            <Link
              href={sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="text-action underline-offset-4 hover:underline"
            >
              {sourceLabel}
            </Link>
          ) : (
            sourceLabel
          )}
        </p>
        {freshnessNote ? (
          <p className="text-sm text-muted-foreground sm:text-base">
            {freshnessNote}
          </p>
        ) : null}
      </div>
    </section>
  )
}
