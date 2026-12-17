import { SourceAttributionSection } from "@/components/shared/source-attribution-section"

type AmbulanceSourceSectionProps = {
  readonly sourceLabel?: string
  readonly sourceUrl?: string
}

export function AmbulanceSourceSection({
  sourceLabel = "DGHS Facility Registry এবং জাতীয় জরুরি সেবা — অ্যাম্বুলেন্সের প্রাপ্যতা বা ভাড়া নিশ্চিত নয়",
  sourceUrl = "https://hris.mohfw.gov.bd/public/facility-registry/facilities/1681/profile?tab=detailed-information",
}: AmbulanceSourceSectionProps) {
  return (
    <SourceAttributionSection
      headingId="ambulance-source-heading"
      sourceLabel={sourceLabel}
      sourceUrl={sourceUrl}
    />
  )
}
