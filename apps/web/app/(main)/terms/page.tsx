import type { Metadata } from "next"

import { PolicyDocumentPage } from "@/components/shared/policy-document-page"
import { TERMS_OF_USE } from "@/constants/policy.constant"
import { publicPageMetadata } from "@/lib/seo"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: `${TERMS_OF_USE.title} | আরোগদিশা`,
    description: TERMS_OF_USE.description,
    path: "/terms",
  })
}

export default function TermsPage() {
  return <PolicyDocumentPage path="/terms" document={TERMS_OF_USE} />
}
