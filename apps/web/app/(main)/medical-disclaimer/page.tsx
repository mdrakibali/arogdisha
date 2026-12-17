import type { Metadata } from "next"

import { DISCLAIMER_SECTIONS } from "@/constants/pages.constant"
import { PolicyDocumentPage } from "@/components/shared/policy-document-page"

export const metadata: Metadata = {
  title: "চিকিৎসা সংক্রান্ত ঘোষণা | আরোগদিশা",
  description: "আরোগদিশা চিকিৎসকের পরামর্শের বিকল্প নয়।",
}

export default function MedicalDisclaimerPage() {
  return (
    <PolicyDocumentPage
      headingId="medical-disclaimer-heading"
      breadcrumbLabel="চিকিৎসা সংক্রান্ত ঘোষণা"
      title="চিকিৎসা সংক্রান্ত ঘোষণা"
      description="আরোগদিশা চিকিৎসকের পরামর্শের বিকল্প নয়।"
      sections={DISCLAIMER_SECTIONS}
    />
  )
}
