import type {
  FaqItem,
  ServiceCategoryItem,
  TrustPillarItem,
  VisitorGuideLink,
} from "@/types/home.type"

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
