import type { AdminBottomTab, AdminNavGroup } from "@/types/admin.type"

export const ADMIN_BOTTOM_TABS: readonly AdminBottomTab[] = [
  { id: "overview", label: "ওভারভিউ", href: "/" },
  { id: "submissions", label: "জমা", href: "/submissions" },
  { id: "verification", label: "যাচাই", href: "/verification" },
  { id: "reviews", label: "রিভিউ", href: "/reviews" },
] as const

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
      { id: "emergency", label: "জরুরি নম্বর", href: "/emergency" },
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
      { id: "community", label: "পোস্ট ও মন্তব্য", href: "/community" },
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

/** The upazilas a record can belong to. */
export const ADMIN_AREA_OPTIONS = ADMIN_AREA_FILTER_OPTIONS.filter(
  ({ value }) => value !== "all",
)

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

export const EMERGENCY_CATEGORY_OPTIONS = [
  { value: "national_emergency", label: "জাতীয় জরুরি সেবা" },
  { value: "national_helpline", label: "সরকারি হেল্পলাইন" },
  { value: "fire_service", label: "ফায়ার সার্ভিস" },
  { value: "police", label: "পুলিশ" },
  { value: "health_office", label: "স্বাস্থ্য দপ্তর" },
  { value: "other", label: "অন্যান্য" },
] as const
