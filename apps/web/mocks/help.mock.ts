import type { HelpAreaOption, HelpTopicCardItem } from "@/types/help.type"

export const HELP_AREA_OPTIONS: readonly HelpAreaOption[] = [
  { value: "all", label: "উপজেলা: সব" },
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
  { value: "baliadangi", label: "বালিয়াডাঙ্গী" },
  { value: "haripur", label: "হরিপুর" },
] as const

export const HELP_TOPIC_ITEMS: readonly HelpTopicCardItem[] = [
  {
    id: "hospital-guide",
    title: "হাসপাতাল গাইড",
    description: "টিকিট, বিভাগ ও কাউন্টার",
    buttonLabel: "গাইড দেখুন",
    href: "/hospital-guide",
    icon: "hospital",
    keywords: ["হাসপাতাল", "গাইড", "টিকিট", "বিভাগ", "কাউন্টার", "hospital"],
  },
  {
    id: "complaint-guidance",
    title: "অভিযোগের নির্দেশনা",
    description: "সরকারি অভিযোগের মাধ্যম",
    buttonLabel: "নির্দেশনা দেখুন",
    href: "/complaint-guidance",
    icon: "guidance",
    keywords: ["অভিযোগ", "নির্দেশনা", "grs", "complaint"],
  },
  {
    id: "corrections",
    title: "তথ্য সংশোধন",
    description: "ভুল বা অসম্পূর্ণ তথ্য জানান",
    buttonLabel: "সংশোধন করুন",
    href: "/corrections",
    icon: "correction",
    keywords: ["তথ্য", "সংশোধন", "ভুল", "correction"],
  },
  {
    id: "contribute",
    title: "নতুন তথ্য দিন",
    description: "প্রকাশিত তথ্যের উৎস শেয়ার করুন",
    buttonLabel: "তথ্য দিন",
    href: "/contribute",
    icon: "contribute",
    keywords: ["নতুন তথ্য", "যোগ", "উৎস", "contribute"],
  },
  {
    id: "emergency",
    title: "জরুরি যোগাযোগ",
    description: "সরকারি জরুরি হেল্পলাইন",
    buttonLabel: "যোগাযোগ দেখুন",
    href: "/emergency",
    icon: "emergency",
    keywords: ["জরুরি", "৯৯৯", "১৬২৬৩", "হেল্পলাইন", "emergency"],
  },
  {
    id: "faq",
    title: "সাধারণ জিজ্ঞাসা",
    description: "আরোগদিশা সম্পর্কে জানতে",
    buttonLabel: "প্রশ্ন দেখুন",
    href: "/#faq",
    icon: "faq",
    keywords: ["জিজ্ঞাসা", "প্রশ্ন", "faq", "আরোগদিশা"],
  },
] as const

