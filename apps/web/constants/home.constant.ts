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
    subtitle: "টেস্টের প্রতিষ্ঠান",
    href: "/clinics",
    icon: "microscope",
  },
  {
    id: "test-price",
    title: "টেস্টের দাম",
    subtitle: "দাম তুলনা",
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
    id: "blood-donor",
    title: "রক্তদাতা",
    subtitle: "খুঁজুন বা নিজে হোন",
    href: "/blood-donation",
    icon: "heart",
  },
] as const

export const HERO_QUICK_LINKS = [
  { label: "আজ কোন ডাক্তার বসছেন", href: "/doctors?day=today" },
  { label: "রক্তদাতার কার্ড বানান", href: "/blood-donation/card" },
  { label: "রক্ত লাগবে", href: "/blood-donation" },
  { label: "টেস্টের খরচ", href: "/test-prices" },
  { label: "জরুরি নম্বর", href: "/emergency" },
  { label: "কাছে কোথায় কী", href: "/nearby" },
  { label: "সব ডাক্তার", href: "/doctors" },
  { label: "হাসপাতাল", href: "/hospitals" },
  { label: "ক্লিনিক ও ডায়াগনস্টিক", href: "/clinics" },
  { label: "ফার্মেসি", href: "/pharmacies" },
  { label: "অ্যাম্বুলেন্স", href: "/ambulances" },
  { label: "ব্লাড ব্যাংক", href: "/blood-banks" },
  { label: "ম্যাপ", href: "/map" },
  { label: "কমিউনিটি", href: "/community" },
  { label: "হাসপাতাল গাইড", href: "/hospital-guide" },
  { label: "দালাল থেকে সাবধান", href: "/broker-warning" },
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
    title: "স্বচ্ছ দাম",
    description: "একই টেস্টের প্রকাশিত দাম তুলনা করুন।",
    icon: "flask",
  },
  {
    id: "accessible",
    title: "সবার জন্য সহজ",
    description: "সহজ বাংলায় তথ্য পড়ুন, ভুল দেখলে সংশোধনের প্রস্তাব দিন।",
    icon: "help",
  },
] as const
