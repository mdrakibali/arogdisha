import { SourceAttributionSection } from "@/components/shared/source-attribution-section"

type BloodBankSourceSectionProps = {
  readonly sourceLabel: string
  readonly sourceUrl?: string
}

export function BloodBankSourceSection({
  sourceLabel,
  sourceUrl,
}: BloodBankSourceSectionProps) {
  return (
    <SourceAttributionSection
      headingId="blood-bank-source-heading"
      sourceLabel={sourceLabel}
      sourceUrl={sourceUrl}
    />
  )
}
