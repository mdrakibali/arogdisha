import type { Metadata } from "next"

import { PolicyDocumentPage } from "@/components/shared/policy-document-page"
import { MEDICAL_DISCLAIMER } from "@/constants/policy.constant"

export const metadata: Metadata = {
  title: `${MEDICAL_DISCLAIMER.title} | আরোগদিশা`,
  description: MEDICAL_DISCLAIMER.description,
}

export default function MedicalDisclaimerPage() {
  return (
    <PolicyDocumentPage
      path="/medical-disclaimer"
      document={MEDICAL_DISCLAIMER}
    />
  )
}
