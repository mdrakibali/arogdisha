import { CLINIC_DIRECTORY_ITEMS } from "@/mocks/clinic.mock"

import type {
  BloodBankPreviewItem,
  DiagnosticPricePreviewRow,
  EmergencyContactCard,
  ExperienceTopicItem,
  FaqItem,
  HospitalHighlightData,
  ServiceCategoryItem,
  TrustPillarItem,
  VisitorGuideLink,
} from "@/types/home.type"

/**
 * Illustrative homepage preview data aligned with Figma Page 1 (node 4:103).
 * Follows BR-030 to BR-037: clearly labeled illustrative prices,
 * no blood sales, no embedded maps/ETAs, and initials instead of AI portraits.
 */
export const HOME_CATEGORY_ITEMS: readonly ServiceCategoryItem[] = [
  {
    id: "hospital",
    title: "হাসপাতাল",
    subtitle: "বিভাগ ও সেবা",
    href: "/hospitals",
    icon: "hospital",
  },
  {
    id: "doctor",
    title: "ডাক্তার",
    subtitle: "চেম্বার ও সময়সূচি",
    href: "/doctors",
    icon: "stethoscope",
  },
  {
    id: "diagnostic",
    title: "ডায়াগনস্টিক",
    subtitle: "পরীক্ষার প্রতিষ্ঠান",
    href: "/clinics",
    icon: "microscope",
  },
  {
    id: "test-price",
    title: "পরীক্ষার মূল্য",
    subtitle: "মূল্য তুলনা",
    href: "/test-prices",
    icon: "receipt",
  },
  {
    id: "pharmacy",
    title: "ফার্মেসি",
    subtitle: "ঠিকানা ও সময়",
    href: "/pharmacies",
    icon: "pill",
  },
  {
    id: "blood-bank",
    title: "ব্লাড ব্যাংক",
    subtitle: "প্রতিষ্ঠানের যোগাযোগ",
    href: "/blood-banks",
    icon: "droplet",
  },
  {
    id: "ambulance",
    title: "অ্যাম্বুলেন্স",
    subtitle: "জরুরি যোগাযোগ",
    href: "/ambulances",
    icon: "ambulance",
  },
  {
    id: "citizen-help",
    title: "নাগরিক সহায়তা",
    subtitle: "জরুরি ও অন্যান্য সহায়তা",
    href: "/emergency",
    icon: "life-buoy",
  },
] as const

export const FEATURED_HOSPITAL_HIGHLIGHT: HospitalHighlightData = {
  eyebrow: "সরকারি হাসপাতালের তথ্য",
  title: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
  description:
    "হাসপাতালের বহির্বিভাগ, ভর্তি, জরুরি সেবা ও যোগাযোগের তথ্য জানুন। যাওয়ার আগে প্রয়োজনীয় নির্দেশনা দেখে নিন।",
  verificationNote: "যাওয়ার আগে প্রকাশিত তথ্য ও সময়সূচি নিশ্চিত করে নিন।",
  detailHref: "/hospitals",
  detailLabel: "হাসপাতালের বিস্তারিত",
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=26.024085%2C88.459747",
  mapsLabel: "Google Maps-এ যাওয়ার পথ",
} as const

export const HOME_DIAGNOSTIC_PRICE_ROWS: readonly DiagnosticPricePreviewRow[] =
  CLINIC_DIRECTORY_ITEMS[0]?.testPrices.map((test) => ({
    id: test.testName,
    testName: test.method ? `${test.testName} (${test.method})` : test.testName,
    publishedPriceLabel:
      test.priceBdt === null ? "তথ্য নেই" : `৳${test.priceBdt} (ডেমো)`,
  })) ?? []

export const HOME_BLOOD_BANK_PREVIEWS: readonly BloodBankPreviewItem[] = [
  {
    id: "bb-thakurgaon",
    name: "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    location: "ঠাকুরগাঁও সদর",
    href: "/blood-banks",
  },
  {
    id: "bb-sandhani",
    name: "সন্ধানী ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    location: "ঠাকুরগাঁও সদর",
    href: "/blood-banks",
  },
  {
    id: "bb-bandhan",
    name: "বন্ধন ব্লাড ব্যাংক ও সঞ্চালন কেন্দ্র",
    location: "ঠাকুরগাঁও সদর",
    href: "/blood-banks",
  },
] as const

export const HOME_EXPERIENCE_TOPICS: readonly ExperienceTopicItem[] = [
  {
    id: "topic-broker",
    title: "দালাল ও হয়রানি",
    description: "সেবা নিতে গিয়ে হয়রানির অভিজ্ঞতা",
    href: "/experiences",
  },
  {
    id: "topic-fee",
    title: "ফি ও অপেক্ষা",
    description: "সেবার খরচ ও অপেক্ষার অভিজ্ঞতা",
    href: "/experiences",
  },
  {
    id: "topic-service",
    title: "সেবা ও আচরণ",
    description: "সেবার মান ও ব্যবহারের অভিজ্ঞতা",
    href: "/experiences",
  },
] as const

export const HOME_VISITOR_GUIDE_LINKS: readonly VisitorGuideLink[] = [
  {
    id: "ticket",
    label: "কোথায় টিকিট সংগ্রহ করবেন?",
    href: "/hospital-guide",
  },
  {
    id: "departments",
    label: "কোন বিভাগে কী সেবা পাওয়া যায়?",
    href: "/hospital-guide",
  },
  {
    id: "counters",
    label: "কোন কাউন্টার বা বিভাগে যাবেন?",
    href: "/hospital-guide",
  },
] as const

export const HOME_EMERGENCY_CARDS: readonly EmergencyContactCard[] = [
  {
    id: "999",
    title: "৯৯৯ — জরুরি সেবা",
    description: "জাতীয় জরুরি সেবা। জরুরি অবস্থায় ফোন করুন।",
    href: "/emergency",
    icon: "phone",
  },
  {
    id: "16263",
    title: "১৬২৬৩ — স্বাস্থ্য বাতায়ন",
    description: "সরকারি স্বাস্থ্যসেবা হেল্পলাইনের তথ্য।",
    href: "/emergency",
    icon: "heart",
  },
  {
    id: "complaint",
    title: "অভিযোগের নির্দেশনা",
    description: "সরকারি অভিযোগের মাধ্যম ও প্রয়োজনীয় নির্দেশনা।",
    href: "/complaint-guidance",
    icon: "file",
  },
] as const

export const HOME_TRUST_PILLARS: readonly TrustPillarItem[] = [
  {
    id: "source",
    title: "তথ্যের উৎস",
    description: "প্রকাশিত তথ্যের উৎস ও যাচাইয়ের তারিখ দেখুন।",
    icon: "shield",
  },
  {
    id: "transparent-price",
    title: "স্বচ্ছ মূল্য",
    description: "একই পরীক্ষার প্রকাশিত মূল্য তুলনা করুন।",
    icon: "flask",
  },
  {
    id: "accessible",
    title: "সবার জন্য সহজ",
    description: "সহজ বাংলায় তথ্য পড়ুন, ভুল দেখলে সংশোধনের প্রস্তাব দিন।",
    icon: "help",
  },
] as const

export const HOME_FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "faq-official",
    question: "আরোগদিশা কি সরকারি হাসপাতালের ওয়েবসাইট?",
    answer:
      "না। আরোগদিশা একটি স্বাধীন নাগরিক স্বাস্থ্যতথ্য উদ্যোগ; এটি কোনো সরকারি হাসপাতাল বা স্বাস্থ্য প্রতিষ্ঠানের অফিসিয়াল ওয়েবসাইট নয়।",
  },
  {
    id: "faq-sources",
    question: "তথ্যগুলো কোথা থেকে সংগ্রহ করা হয়?",
    answer:
      "DGHS Facility Registry, সংশ্লিষ্ট প্রতিষ্ঠানের প্রকাশিত তথ্য এবং নাগরিকদের পাঠানো যাচাইযোগ্য সংশোধনের মাধ্যমে তথ্য হালনাগাদ করা হয়।",
  },
  {
    id: "faq-prices",
    question: "পরীক্ষার মূল্য পরিবর্তন হলে কী করব?",
    answer:
      "প্রকাশিত মূল্য পরিবর্তিত হতে পারে। যাওয়ার আগে সংশ্লিষ্ট প্রতিষ্ঠানে নিশ্চিত করুন এবং ভুল বা পুরোনো তথ্য দেখলে তথ্য সংশোধন পাতায় প্রস্তাব পাঠান।",
  },
  {
    id: "faq-corrections",
    question: "ভুল তথ্য কীভাবে জানাব?",
    answer:
      "Google অ্যাকাউন্ট দিয়ে প্রবেশ করে তথ্য সংশোধন বা নতুন তথ্য যোগ করার ফর্মে সঠিক তথ্য ও উৎস জমা দিন। মডারেশন যাচাইয়ের পর পরিবর্তন প্রকাশিত হবে।",
  },
] as const
