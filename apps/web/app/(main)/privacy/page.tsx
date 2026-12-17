import type { Metadata } from "next"

import { PRIVACY_SECTIONS } from "@/constants/pages.constant"
import { PolicyDocumentPage } from "@/components/shared/policy-document-page"

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি | আরোগদিশা",
  description: "আরোগদিশা প্ল্যাটফর্মে আপনার তথ্য ব্যবহারের নীতি।",
}

export default function PrivacyPage() {
  return (
    <PolicyDocumentPage
      headingId="privacy-policy-heading"
      breadcrumbLabel="গোপনীয়তা নীতি"
      title="গোপনীয়তা নীতি"
      description="আপনার তথ্য ব্যবহারের নীতি।"
      sections={PRIVACY_SECTIONS}
    />
  )
}
