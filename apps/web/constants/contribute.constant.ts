import type { ContributeCategoryItem } from "@/types/contribute.type"

export const CONTRIBUTE_CATEGORIES: readonly ContributeCategoryItem[] = [
  {
    id: "doctor",
    title: "ডাক্তার",
    description: "ডাক্তারের পরিচয় ও যোগ্যতা",
    href: "/contribute/doctor",
  },
  {
    id: "clinic",
    title: "ক্লিনিক ও ডায়াগনস্টিক",
    description: "প্রতিষ্ঠানের ঠিকানা ও যোগাযোগ",
    href: "/contribute/clinic",
  },
  {
    id: "blood-bank",
    title: "ব্লাড ব্যাংক",
    description: "রক্ত পরিসঞ্চালন কেন্দ্রের পরিচয় ও যোগাযোগ",
    href: "/contribute/blood-bank",
  },
  {
    id: "pharmacy",
    title: "ফার্মেসি",
    description: "ঠিকানা, লাইসেন্স ও সময়",
    href: "/contribute/pharmacy",
  },
  {
    id: "ambulance",
    title: "অ্যাম্বুলেন্স",
    description: "সেবার এলাকা ও যোগাযোগ",
    href: "/contribute/ambulance",
  },
  {
    id: "correction",
    title: "তথ্য সংশোধন",
    description: "ভুল তথ্যের সংশোধন প্রস্তাব",
    href: "/corrections",
  },
] as const

export const CONTRIBUTE_HOW_IT_WORKS_STEPS: readonly string[] = [
  "১. প্রয়োজনীয় তথ্য পূরণ করুন।",
  "২. উৎসের তথ্য জমা দিন।",
  "৩. ডুপ্লিকেট ও উৎস যাচাই হবে।",
  "৪. অনুমোদিত তথ্য প্রকাশ হবে। চেম্বারের সময় বদলালে আরও ২ জন নিশ্চিত করলেই হবে।",
  "৫. নিজের কার্যক্রমে অবস্থা দেখুন।",
] as const

export const PHARMACY_HOW_IT_WORKS_STEPS: readonly string[] = [
  "১. Google দিয়ে প্রবেশ করুন।",
  "২. উৎসসহ তথ্য জমা দিন।",
  "৩. ডুপ্লিকেট ও উৎস যাচাই হবে।",
  "৪. অনুমোদিত তথ্য প্রকাশ হবে।",
  "৫. নিজের কার্যক্রমে অবস্থা দেখুন।",
] as const
