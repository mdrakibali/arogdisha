import type { Metadata } from "next"

import {
  PolicyDocumentPage,
  type PolicySectionItem,
} from "@/components/shared/policy-document-page"

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি | আরোগদিশা",
  description: "আরোগদিশা প্ল্যাটফর্মে আপনার তথ্য ব্যবহারের নীতি।",
}

const PRIVACY_SECTIONS: readonly PolicySectionItem[] = [
  {
    id: "account-info",
    title: "অ্যাকাউন্টের তথ্য",
    body: "Google প্রবেশের মাধ্যমে প্রয়োজনীয় পরিচয় ও ইমেইল ব্যবহার করার পরিকল্পনা রয়েছে।",
  },
  {
    id: "submitted-info",
    title: "জমা দেওয়া তথ্য",
    body: "মতামত, সংশোধন ও অভিযোগ পর্যালোচনার জন্য প্রয়োজনীয় তথ্য ব্যবহৃত হবে।",
  },
  {
    id: "location",
    title: "লোকেশন",
    body: "এলাকা নির্বাচন করা যায়; সুনির্দিষ্ট লোকেশন অনুমতি ঐচ্ছিক।",
  },
  {
    id: "sensitive-data",
    title: "সংবেদনশীল তথ্য",
    body: "রোগীর মেডিক্যাল রেকর্ড, পরিচয়পত্র বা অপ্রয়োজনীয় ব্যক্তিগত তথ্য জমা দেবেন না।",
  },
  {
    id: "account-control",
    title: "অ্যাকাউন্ট নিয়ন্ত্রণ",
    body: "সেশন শেষ ও তথ্য মুছে ফেলার অনুরোধের ব্যবস্থা থাকবে।",
  },
] as const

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

