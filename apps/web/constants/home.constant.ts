import type { ServiceCategoryItem, TrustPillarItem } from "@/types/home.type"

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

export const HERO_QUICK_LINKS = [
  { label: "আজ কোন ডাক্তার বসছেন", href: "/doctors?day=today" },
  { label: "কাছে কোথায় কী", href: "/nearby" },
  { label: "পরীক্ষার খরচ", href: "/test-prices" },
  { label: "রক্ত লাগবে", href: "/blood-banks" },
  { label: "জরুরি নম্বর", href: "/emergency" },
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
