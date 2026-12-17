import type { PolicySectionItem } from "@/components/shared/policy-document-page"

export const NATIONAL_HELPLINES = [
  {
    id: "999",
    title: "জাতীয় জরুরি সেবা",
    subtitle: "জরুরি পুলিশ, ফায়ার ও অ্যাম্বুলেন্স সহায়তা।",
    displayNumber: "৯৯৯",
    telHref: "tel:999",
  },
  {
    id: "16263",
    title: "স্বাস্থ্য বাতায়ন",
    subtitle: "সরকারি স্বাস্থ্যসেবা হেল্পলাইন।",
    displayNumber: "১৬২৬৩",
    telHref: "tel:16263",
  },
] as const

export const LOCAL_EMERGENCY_SERVICES = [
  {
    id: "hospital",
    title: "হাসপাতাল",
    description: "জরুরি বিভাগের যোগাযোগ",
    buttonLabel: "হাসপাতাল খুঁজুন",
    href: "/hospitals",
  },
  {
    id: "ambulance",
    title: "অ্যাম্বুলেন্স",
    description: "সেবা ও যোগাযোগের তালিকা",
    buttonLabel: "তালিকা দেখুন",
    href: "/ambulances",
  },
  {
    id: "blood-bank",
    title: "ব্লাড ব্যাংক",
    description: "রক্ত পরিসঞ্চালন কেন্দ্র",
    buttonLabel: "তালিকা দেখুন",
    href: "/blood-banks",
  },
] as const

export const COMPLAINT_CHANNELS = [
  {
    id: "hospital-authority",
    title: "হাসপাতালের দায়িত্বপ্রাপ্ত কর্তৃপক্ষ",
    description:
      "স্থানীয় সেবা, কাউন্টার বা প্রশাসনিক সমস্যায় সংশ্লিষ্ট কর্তৃপক্ষের সঙ্গে যোগাযোগ করুন।",
    buttonLabel: "হাসপাতালের যোগাযোগ",
    href: "/hospitals",
    external: false,
  },
  {
    id: "grs-portal",
    title: "সরকারি অভিযোগ প্রতিকার ব্যবস্থা",
    description: "সরকারি সেবা সংক্রান্ত অভিযোগের জন্য GRS-এর নির্দেশনা অনুসরণ করুন।",
    buttonLabel: "সরকারি অভিযোগ পোর্টাল",
    href: "https://www.grs.gov.bd/",
    external: true,
  },
  {
    id: "arogdisha-correction",
    title: "আরোগদিশার তথ্য নিয়ে সমস্যা",
    description: "আমাদের ওয়েবসাইটের ভুল তথ্য সংশোধনের অনুরোধ পাঠান।",
    buttonLabel: "তথ্য সংশোধন",
    href: "/corrections",
    external: false,
  },
] as const

export const ABOUT_PRINCIPLES = [
  {
    id: "easy-info",
    title: "সহজ তথ্য",
    description: "বাংলায় প্রয়োজনীয় সেবা খোঁজা।",
  },
  {
    id: "transparency",
    title: "স্বচ্ছতা",
    description: "উৎস, যাচাইয়ের অবস্থা ও প্রকাশিত তথ্য।",
  },
  {
    id: "independence",
    title: "স্বাধীনতা",
    description: "সরকারি হাসপাতালের অফিসিয়াল ওয়েবসাইট নয়।",
  },
] as const

export const HOW_IT_WORKS_STEPS = [
  {
    number: "০১",
    title: "তথ্য সংগ্রহ",
    description:
      "সরকারি রেজিস্ট্রি, প্রতিষ্ঠানের প্রকাশিত তথ্য ও নাগরিকদের জমা দেওয়া উৎস।",
  },
  {
    number: "০২",
    title: "তথ্য যাচাই",
    description: "উৎস, পরিচয়, সময়সূচি ও মূল্য পর্যালোচনা।",
  },
  {
    number: "০৩",
    title: "সহজভাবে প্রকাশ",
    description: "অনুসন্ধান ও ডিরেক্টরিতে তথ্য দেখানো।",
  },
  {
    number: "০৪",
    title: "সংশোধন ও হালনাগাদ",
    description: "ভুল তথ্য সম্পর্কে অনুরোধ পেলে পর্যালোচনা।",
  },
] as const

export const TRANSPARENCY_SOURCES = [
  {
    id: "dghs",
    title: "DGHS Facility Registry",
    description: "প্রতিষ্ঠানের পরিচয় ও প্রকাশিত রেজিস্ট্রি তথ্য।",
    status: "তথ্যভেদে যাচাই ও হালনাগাদের অবস্থা আলাদা।",
  },
  {
    id: "facility-published",
    title: "প্রতিষ্ঠানের প্রকাশিত তথ্য",
    description: "যোগাযোগ, বিভাগ, সেবার সময় ও মূল্য তালিকা।",
    status: "তথ্যভেদে যাচাই ও হালনাগাদের অবস্থা আলাদা।",
  },
  {
    id: "citizen-contribution",
    title: "নাগরিকদের অবদান",
    description: "উৎসসহ সংশোধনের অনুরোধ; পর্যালোচনার পরে প্রকাশ।",
    status: "তথ্যভেদে যাচাই ও হালনাগাদের অবস্থা আলাদা।",
  },
] as const

export const VERIFICATION_STATUSES = [
  {
    label: "যাচাইকৃত",
    tone: "bg-accent text-primary",
    description: "উপলব্ধ উৎসের সঙ্গে মিলিয়ে দেখা হয়েছে।",
  },
  {
    label: "যাচাইাধীন",
    tone: "bg-muted text-foreground",
    description: "পর্যালোচনা বাকি; সরাসরি নিশ্চিত করুন।",
  },
  {
    label: "হালনাগাদ প্রয়োজন",
    tone: "bg-destructive/10 text-destructive",
    description: "তথ্য পুরোনো হতে পারে।",
  },
] as const

export const FAQ_ITEMS = [
  {
    id: "gov-website",
    question: "আরোগদিশা কি সরকারি হাসপাতালের ওয়েবসাইট?",
    answer: "না। এটি স্বাধীন নাগরিক স্বাস্থ্যতথ্য উদ্যোগ।",
  },
  {
    id: "account-required",
    question: "তথ্য দেখতে কি অ্যাকাউন্ট লাগবে?",
    answer: "না। তথ্য দেখা ও অনুসন্ধান সবার জন্য উন্মুক্ত।",
  },
  {
    id: "test-price-certainty",
    question: "পরীক্ষার মূল্য কি নিশ্চিত?",
    answer: "প্রকাশিত মূল্য পরিবর্তন হতে পারে। প্রতিষ্ঠান থেকে নিশ্চিত করুন।",
  },
  {
    id: "report-wrong-info",
    question: "ভুল তথ্য কীভাবে জানাব?",
    answer: "তথ্য সংশোধনের মাধ্যমে উৎসসহ অনুরোধ পাঠান।",
  },
  {
    id: "submit-review",
    question: "মতামত দিতে কী লাগবে?",
    answer: "Google দিয়ে প্রবেশ করে মতামত জমা দিন।",
  },
  {
    id: "android-app",
    question: "অ্যান্ড্রয়েড অ্যাপ কোথায় পাব?",
    answer: "প্রস্তুত হলে এই ওয়েবসাইটের ডাউনলোড পেজে প্রকাশ করা হবে।",
  },
] as const

export const PRIVACY_SECTIONS: readonly PolicySectionItem[] = [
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

export const TERMS_SECTIONS: readonly PolicySectionItem[] = [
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

export const DISCLAIMER_SECTIONS: readonly PolicySectionItem[] = [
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
