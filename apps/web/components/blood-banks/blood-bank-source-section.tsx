import { SourceAttributionSection } from "@/components/shared/source-attribution-section"

type BloodBankSourceSectionProps = {
  readonly sourceLabel?: string
  readonly sourceUrl?: string
}

export function BloodBankSourceSection({
  sourceLabel = "DGHS Facility Registry — তিনটি রেজিস্ট্রিভুক্ত নাম, বর্তমান কার্যক্রম নিশ্চিত নয়",
  sourceUrl = "https://hris.mohfw.gov.bd/public/facility-registry",
}: BloodBankSourceSectionProps) {
  return (
    <SourceAttributionSection
      headingId="blood-bank-source-heading"
      sourceLabel={sourceLabel}
      sourceUrl={sourceUrl}
    />
  )
}
