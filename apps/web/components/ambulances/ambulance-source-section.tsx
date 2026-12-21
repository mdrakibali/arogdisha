import { SourceAttributionSection } from "@/components/shared/source-attribution-section"

type AmbulanceSourceSectionProps = {
  readonly sourceLabel: string
  readonly sourceUrl?: string
}

export function AmbulanceSourceSection({
  sourceLabel,
  sourceUrl,
}: AmbulanceSourceSectionProps) {
  return (
    <SourceAttributionSection
      headingId="ambulance-source-heading"
      sourceLabel={sourceLabel}
      sourceUrl={sourceUrl}
    />
  )
}
