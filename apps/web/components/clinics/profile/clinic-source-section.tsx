import type { ClinicDetailWithServices } from "@arogdisha/contracts"
import { SourceAttributionSection } from "@/components/shared/source-attribution-section"
import {
  externalHttpUrl,
  freshnessLabel,
  unavailable,
} from "@/lib/public-display"

export function ClinicSourceSection({
  clinic,
}: {
  clinic: ClinicDetailWithServices
}) {
  return (
    <SourceAttributionSection
      headingId="clinic-source"
      sourceLabel={clinic.sourceName ?? unavailable}
      sourceUrl={externalHttpUrl(clinic.sourceUrl)}
      freshnessNote={freshnessLabel(clinic.lastVerifiedAt, clinic.isStale)}
    />
  )
}
