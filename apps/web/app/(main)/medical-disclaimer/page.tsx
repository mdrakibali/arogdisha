import type { Metadata } from "next"

import { PolicyDocumentPage } from "@/components/shared/policy-document-page"
import { MEDICAL_DISCLAIMER } from "@/constants/policy.constant"
import { publicPageMetadata } from "@/lib/seo"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: `${MEDICAL_DISCLAIMER.title} | আরোগদিশা`,
    description: MEDICAL_DISCLAIMER.description,
    path: "/medical-disclaimer",
  })
}

export default function MedicalDisclaimerPage() {
  return (
    <PolicyDocumentPage
      path="/medical-disclaimer"
      document={MEDICAL_DISCLAIMER}
    />
  )
}
