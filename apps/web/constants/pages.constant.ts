import type { PolicySectionItem } from "@/components/shared/policy-document-page"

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
  },
  {
    id: "facility-published",
    title: "প্রতিষ্ঠানের প্রকাশিত তথ্য",
    description: "যোগাযোগ, বিভাগ, সেবার সময় ও মূল্য তালিকা।",
  },
  {
    id: "citizen-contribution",
    title: "নাগরিকদের অবদান",
    description: "উৎসসহ সংশোধনের অনুরোধ; পর্যালোচনার পরে প্রকাশ।",
  },
] as const

export const VERIFICATION_STATUSES = [
  {
    label: "যাচাইকৃত",
    tone: "bg-accent text-primary",
    description: "উপলব্ধ উৎসের সঙ্গে মিলিয়ে দেখা হয়েছে।",
  },
  {
    label: "যাচাই অপেক্ষমাণ",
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
    answer:
      "আলাদা অ্যাপ এখনো নেই। ফোনের ব্রাউজারে “Add to Home screen” চাপলে অ্যাপের মতোই খুলবে।",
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
    body: "কাছের সেবা দেখতে চাইলে তবেই লোকেশনের অনুমতি চাওয়া হয়। দূরত্ব আপনার ফোনেই হিসাব হয়; অবস্থান আমাদের সার্ভারে পাঠানো বা জমা রাখা হয় না। মানচিত্রে “পথ দেখান” চাপলে পথ বের করার জন্য আপনার অবস্থান OpenStreetMap-এর পথ খোঁজার সেবায় (routing.openstreetmap.de) যায়। মানচিত্রের ছবি আসে OpenFreeMap থেকে।",
  },
  {
    id: "saved-list",
    title: "সেভ করা তালিকা",
    body: "লগইন করে যা সেভ করেন, তা আপনার অ্যাকাউন্টের সঙ্গে জমা থাকে। শুধু আপনি দেখতে পান এবং যেকোনো সময় সরাতে পারেন।",
  },
  {
    id: "blood-donors",
    title: "রক্তদাতার তথ্য",
    body: "রক্তদাতা হলে নাম, রক্তের গ্রুপ, উপজেলা ও কবে রক্ত দিতে পারবেন, তা সবাই দেখেন। ফোন নম্বর তালিকায় থাকে না। শুধু লগইন করা কেউ চাইলে নম্বর দেখতে পান, তখন আপনাকে জানানো হয় এবং কে দেখেছেন তার হিসাব থাকে। যেকোনো সময় তালিকা থেকে নিজের তথ্য মুছে ফেলতে পারেন।",
  },
  {
    id: "community-posts",
    title: "পোস্ট ও মন্তব্য",
    body: "পোস্ট ও মন্তব্যের সঙ্গে আপনার নাম দেখা যায়। প্রশ্ন করার সময় চাইলে নাম লুকানো যায়; তখন শুধু মডারেটর নাম জানতে পারেন। রক্তের পোস্টে দেওয়া নম্বর প্রয়োজন মিটলে বা তারিখ পার হলে আর দেখানো হয় না।",
  },
  {
    id: "assistant",
    title: "কোন ডাক্তার দেখাব",
    body: "সেখানে লেখা সমস্যার কথা উত্তর তৈরি করতে Cloudflare-এর AI সেবায় যায়। আমরা লেখাটি জমা রাখি না, আপনার নাম বা অ্যাকাউন্টের সঙ্গেও যুক্ত করি না। নাম, ফোন নম্বর বা পরিচয়পত্রের তথ্য লিখবেন না।",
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
