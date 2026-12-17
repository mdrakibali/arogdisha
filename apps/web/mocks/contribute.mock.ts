import type {
  ContributeCategoryItem,
  SelectOption,
} from "@/types/contribute.type"

export const CONTRIBUTE_CATEGORIES: readonly ContributeCategoryItem[] = [
  {
    id: "doctor",
    title: "ডাক্তার",
    description: "ডাক্তার, একাধিক চেম্বার ও সময়সূচি",
    href: "/contribute/doctor",
  },
  {
    id: "clinic",
    title: "ক্লিনিক ও ডায়াগনস্টিক",
    description: "প্রতিষ্ঠানের সেবা, পরীক্ষা ও প্রকাশিত ফি",
    href: "/contribute/clinic",
  },
  {
    id: "blood-bank",
    title: "ব্লাড ব্যাংক",
    description: "রক্ত পরিসঞ্চালন সেবা, পরীক্ষা ও প্রকাশিত ফি",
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
    href: "/complaint-guidance",
  },
] as const

export const CONTRIBUTE_HOW_IT_WORKS_STEPS: readonly string[] = [
  "১. প্রয়োজনীয় তথ্য পূরণ করুন।",
  "২. উৎসের তথ্য জমা দিন।",
  "৩. ডুপ্লিকেট ও উৎস যাচাই হবে।",
  "৪. অনুমোদিত তথ্য প্রকাশ হবে।",
  "৫. নিজের কার্যক্রমে অবস্থা দেখুন।",
] as const

export const PHARMACY_HOW_IT_WORKS_STEPS: readonly string[] = [
  "১. Google দিয়ে প্রবেশ করুন।",
  "২. উৎসসহ তথ্য জমা দিন।",
  "৩. ডুপ্লিকেট ও উৎস যাচাই হবে।",
  "৪. অনুমোদিত তথ্য প্রকাশ হবে।",
  "৫. নিজের কার্যক্রমে অবস্থা দেখুন।",
] as const

export const CONTRIBUTE_UPAZILA_OPTIONS: readonly SelectOption[] = [
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
  { value: "baliadangi", label: "বালিয়াডাঙ্গী" },
  { value: "haripur", label: "হরিপুর" },
] as const

export const DOCTOR_SPECIALTY_OPTIONS: readonly SelectOption[] = [
  { value: "medicine", label: "মেডিসিন" },
  { value: "gynecology", label: "গাইনি ও প্রসূতি" },
  { value: "pediatrics", label: "শিশু রোগ" },
  { value: "cardiology", label: "হৃদরোগ" },
  { value: "orthopedics", label: "অর্থোপেডিকস" },
  { value: "surgery", label: "সার্জারি" },
] as const

export const CHAMBER_FACILITY_OPTIONS: readonly SelectOption[] = [
  { value: "general-hospital", label: "২৫০ শয্যা জেনারেল হাসপাতাল" },
  { value: "alpha-diagnostic", label: "আলফা ডায়াগনস্টিক সেন্টার" },
  { value: "new-desh-diagnostic", label: "নিউ দেশ ডায়াগনস্টিক সেন্টার" },
  { value: "seven-day-diagnostic", label: "সেভেন ডে ডায়াগনস্টিক সেন্টার" },
] as const

export const CLINIC_SERVICE_TYPE_OPTIONS: readonly SelectOption[] = [
  { value: "diagnostic", label: "ডায়াগনস্টিক সেন্টার" },
  { value: "clinic", label: "প্রাইভেট ক্লিনিক" },
  { value: "hospital", label: "বেসরকারি হাসপাতাল" },
] as const

export const BLOOD_BANK_SERVICE_TYPE_OPTIONS: readonly SelectOption[] = [
  { value: "transfusion-center", label: "রক্ত পরিসঞ্চালন কেন্দ্র" },
  { value: "blood-bank", label: "ব্লাড ব্যাংক" },
] as const

export const WEEKDAY_OPTIONS: readonly SelectOption[] = [
  { value: "sat", label: "শনি" },
  { value: "sun", label: "রবি" },
  { value: "mon", label: "সোম" },
  { value: "tue", label: "মঙ্গল" },
  { value: "wed", label: "বুধ" },
  { value: "thu", label: "বৃহ" },
  { value: "fri", label: "শুক্র" },
] as const

