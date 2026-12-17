import type { Metadata } from "next"

import { TERMS_SECTIONS } from "@/constants/pages.constant"
import { PolicyDocumentPage } from "@/components/shared/policy-document-page"

export const metadata: Metadata = {
  title: "ব্যবহারের শর্তাবলি | আরোগদিশা",
  description: "আরোগদিশা স্বাস্থ্যতথ্য প্ল্যাটফর্ম ব্যবহারের মূল নিয়ম।",
}

export default function TermsPage() {
  return (
    <PolicyDocumentPage
      headingId="terms-of-service-heading"
      breadcrumbLabel="ব্যবহারের শর্তাবলি"
      title="ব্যবহারের শর্তাবলি"
      description="স্বাস্থ্যতথ্য প্ল্যাটফর্ম ব্যবহারের মূল নিয়ম।"
      sections={TERMS_SECTIONS}
    />
  )
}
