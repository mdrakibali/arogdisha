import type { Metadata } from "next"

import {
  PolicyDocumentPage,
  type PolicySectionItem,
} from "@/components/shared/policy-document-page"

export const metadata: Metadata = {
  title: "চিকিৎসা সংক্রান্ত ঘোষণা | আরোগদিশা",
  description: "আরোগদিশা চিকিৎসকের পরামর্শের বিকল্প নয়।",
}

const DISCLAIMER_SECTIONS: readonly PolicySectionItem[] = [
  {
    id: "informational-service",
    title: "তথ্যভিত্তিক সেবা",
    body: "এই প্ল্যাটফর্ম রোগ নির্ণয়, চিকিৎসা বা প্রেসক্রিপশন দেয় না।",
  },
  {
    id: "published-info",
    title: "প্রকাশিত তথ্য",
    body: "চিকিৎসকের সময়সূচি, প্রতিষ্ঠানের সেবা ও ফি পরিবর্তন হতে পারে।",
  },
  {
    id: "emergency-situations",
    title: "জরুরি অবস্থা",
    body: "জরুরি অবস্থায় সরাসরি জরুরি সেবা বা নিকটস্থ চিকিৎসা প্রতিষ্ঠানের সাহায্য নিন।",
  },
  {
    id: "independent-initiative",
    title: "স্বাধীন উদ্যোগ",
    body: "আরোগদিশা কোনো সরকারি হাসপাতালের অফিসিয়াল ওয়েবসাইট নয়।",
  },
] as const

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

