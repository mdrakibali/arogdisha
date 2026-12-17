import type { Metadata } from "next"

import {
  PolicyDocumentPage,
  type PolicySectionItem,
} from "@/components/shared/policy-document-page"

export const metadata: Metadata = {
  title: "ব্যবহারের শর্তাবলি | আরোগদিশা",
  description: "আরোগদিশা স্বাস্থ্যতথ্য প্ল্যাটফর্ম ব্যবহারের মূল নিয়ম।",
}

const TERMS_SECTIONS: readonly PolicySectionItem[] = [
  {
    id: "service-purpose",
    title: "সেবার উদ্দেশ্য",
    body: "আরোগদিশা তথ্য খোঁজার সহায়ক স্বাধীন উদ্যোগ।",
  },
  {
    id: "info-limitations",
    title: "তথ্যের সীমাবদ্ধতা",
    body: "প্রকাশিত তথ্য পরিবর্তন হতে পারে; সেবা ও মূল্য সরাসরি নিশ্চিত করুন।",
  },
  {
    id: "user-contribution",
    title: "ব্যবহারকারীর অবদান",
    body: "সঠিক উৎস দিন; ব্যক্তিগত আক্রমণ বা অন্যের গোপনীয় তথ্য প্রকাশ করবেন না।",
  },
  {
    id: "moderation-review",
    title: "পর্যালোচনা",
    body: "জমা দেওয়া তথ্য নীতিমালা অনুযায়ী পর্যালোচনা করা হবে।",
  },
] as const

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

