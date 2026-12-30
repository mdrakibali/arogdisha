import type { Metadata } from "next"

import { PolicyDocumentPage } from "@/components/shared/policy-document-page"
import { TERMS_OF_USE } from "@/constants/policy.constant"

export const metadata: Metadata = {
  title: `${TERMS_OF_USE.title} | আরোগদিশা`,
  description: TERMS_OF_USE.description,
}

export default function TermsPage() {
  return <PolicyDocumentPage path="/terms" document={TERMS_OF_USE} />
}
