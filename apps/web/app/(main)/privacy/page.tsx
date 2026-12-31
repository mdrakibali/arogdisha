import type { Metadata } from "next"

import { PolicyDocumentPage } from "@/components/shared/policy-document-page"
import { PRIVACY_POLICY } from "@/constants/privacy.constant"
import { publicPageMetadata } from "@/lib/seo"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: `${PRIVACY_POLICY.title} | আরোগদিশা`,
    description: PRIVACY_POLICY.description,
    path: "/privacy",
  })
}

export default function PrivacyPage() {
  return <PolicyDocumentPage path="/privacy" document={PRIVACY_POLICY} />
}
