import type { Metadata } from "next"

import { PolicyDocumentPage } from "@/components/shared/policy-document-page"
import { PRIVACY_POLICY } from "@/constants/privacy.constant"

export const metadata: Metadata = {
  title: `${PRIVACY_POLICY.title} | আরোগদিশা`,
  description: PRIVACY_POLICY.description,
}

export default function PrivacyPage() {
  return <PolicyDocumentPage path="/privacy" document={PRIVACY_POLICY} />
}
