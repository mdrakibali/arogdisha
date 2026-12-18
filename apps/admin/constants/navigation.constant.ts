import type { AdminNavGroup } from "@/types/admin.type"

export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    id: "workspace",
    label: "কার্যক্ষেত্র",
    items: [{ id: "overview", label: "ওভারভিউ", href: "/" }],
  },
  {
    id: "directory",
    label: "ডিরেক্টরি",
    items: [
      { id: "hospitals", label: "হাসপাতাল ও গাইড", href: "/hospitals" },
      { id: "doctors", label: "ডাক্তার", href: "/doctors" },
      {
        id: "clinics",
        label: "ক্লিনিক ও ডায়াগনস্টিক",
        href: "/clinics",
      },
      { id: "blood-banks", label: "ব্লাড ব্যাংক", href: "/blood-banks" },
      {
        id: "pharmacies-ambulances",
        label: "ফার্মেসি ও অ্যাম্বুলেন্স",
        href: "/pharmacies-ambulances",
      },
      { id: "test-prices", label: "পরীক্ষার মূল্য", href: "/test-prices" },
      { id: "specialties", label: "বিশেষজ্ঞতা ক্যাটালগ", href: "/specialties" },
      { id: "medical-tests", label: "টেস্ট ক্যাটালগ", href: "/medical-tests" },
    ],
  },
  {
    id: "community",
    label: "কমিউনিটি",
    items: [
      {
        id: "submissions",
        label: "নতুন তথ্য ও সংশোধন",
        href: "/submissions",
      },
      { id: "reviews", label: "রেটিং ও রিভিউ", href: "/reviews" },
    ],
  },
  {
    id: "governance",
    label: "গভর্ন্যান্স",
    items: [
      { id: "verification", label: "তথ্য যাচাইকরণ", href: "/verification" },
      { id: "audit-log", label: "অডিট লগ", href: "/audit-log" },
      {
        id: "contributors",
        label: "ব্যবহারকারী ও অ্যাডমিন",
        href: "/contributors",
      },
    ],
  },
] as const

export const ADMIN_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "সব অবস্থা" },
  { value: "needs-verification", label: "যাচাই প্রয়োজন" },
  { value: "pending", label: "পর্যালোচনাধীন" },
  { value: "registry-matched", label: "রেজিস্ট্রি মিলিত" },
  { value: "verified", label: "যাচাইকৃত" },
  { value: "private", label: "ব্যক্তিগত" },
] as const

export const ADMIN_AREA_FILTER_OPTIONS = [
  { value: "all", label: "সব এলাকা" },
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
  { value: "baliadangi", label: "বালিয়াডাঙ্গী" },
  { value: "haripur", label: "হরিপুর" },
] as const

export const ADMIN_SPECIALTY_OPTIONS = [
  { value: "medicine", label: "মেডিসিন" },
  { value: "gynecology", label: "গাইনি ও প্রসূতি" },
  { value: "pediatrics", label: "শিশু রোগ" },
  { value: "cardiology", label: "হৃদরোগ" },
  { value: "orthopedics", label: "অর্থোপেডিকস" },
] as const

export const ADMIN_SPECIALTY_ICON_OPTIONS = [
  { value: "stethoscope", label: "স্টেথোস্কোপ (মেডিসিন)" },
  { value: "heart-pulse", label: "হৃদস্পন্দন (হৃদরোগ)" },
  { value: "baby", label: "শিশু ও মাতৃসেবা (গাইনি/শিশু)" },
  { value: "bone", label: "অস্থি ও জোড়া (অর্থোপেডিকস)" },
  { value: "brain", label: "স্নায়ু ও মস্তিষ্ক (নিউরোলজি)" },
  { value: "eye", label: "চক্ষু (অপথ্যালমোলজি)" },
  { value: "activity", label: "জরুরি ও ইনটেনসিভ কেয়ার" },
  { value: "pill", label: "সাধারণ চিকিৎসা ও ওষুধ" },
] as const

export const ADMIN_TEST_CATEGORY_OPTIONS = [
  { value: "blood", label: "রক্ত ও প্যাথলজি (Blood)" },
  { value: "imaging", label: "ইমেজিং ও রেডিওলজি (Imaging)" },
  { value: "other", label: "অন্যান্য পরীক্ষা (Other)" },
] as const

export const ADMIN_MEDICAL_TEST_OPTIONS = [
  { value: "cbc", label: "সম্পূর্ণ রক্ত পরীক্ষা (CBC)" },
  { value: "ecg", label: "ইসিজি (ECG)" },
  { value: "blood-sugar", label: "রক্তের শর্করা (Blood Sugar)" },
  { value: "ultrasonography", label: "আল্ট্রাসনোগ্রাফি (USG)" },
] as const

export const ADMIN_FACILITY_SELECT_OPTIONS = [
  { value: "sample-clinic-1", label: "নমুনা ডায়াগনস্টিক সেন্টার (কাল্পনিক)" },
  {
    value: "sample-hospital-1",
    label: "২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও",
  },
] as const
