import type { PharmacyProfile } from "@/types/pharmacy.type"

export const PHARMACY_AREA_OPTIONS = [
  { value: "all", label: "সব এলাকা" },
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
  { value: "baliadangi", label: "বালিয়াডাঙ্গী" },
] as const

export const PHARMACY_AREA_FILTERS = [
  { id: "sadar", label: "ঠাকুরগাঁও সদর" },
  { id: "pirganj", label: "পীরগঞ্জ" },
  { id: "ranisankail", label: "রাণীশংকৈল" },
  { id: "baliadangi", label: "বালিয়াডাঙ্গী" },
] as const

export const PHARMACY_INFO_FILTERS = [
  { id: "hours", label: "খোলার সময় প্রকাশিত" },
  { id: "phone", label: "ফোন নম্বর প্রকাশিত" },
] as const

export const PHARMACY_PROFILES: readonly PharmacyProfile[] = [
  {
    id: "ph-sushri",
    slug: "sushri-medical-store",
    name: "মেসার্স সুশ্রী মেডিকেল স্টোর",
    areaKey: "sadar",
    areaLabel: "ঠাকুরগাঁও সদর",
    address: "হাসপাতাল রোড, ঠাকুরগাঁও সদর",
    openingHours: "তথ্য নেই",
    contactDetail: "তথ্য নেই",
    licenseNo: "THA-000063",
    licenseNote: "THA-000063 · বর্তমান অবস্থা নিশ্চিত করুন",
    hasPublishedHours: false,
    hasPublishedPhone: false,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Hospital+Road+Thakurgaon+Sadar",
    sourceLabel: "Social Bangla — প্রকাশিত ফার্মেসি তালিকা",
    sourceUrl: "https://dgda.gov.bd/",
    freshnessNote:
      "তথ্য সংগ্রহ: ১৬ ডিসেম্বর ২০২৬ · সরাসরি ফোনে বা মাঠপর্যায়ে যাচাই করা হয়নি।",
  },
  {
    id: "ph-sabuya",
    slug: "sabuya-medical-store",
    name: "মেসার্স সাবুয়া মেডিকেল স্টোর",
    areaKey: "sadar",
    areaLabel: "ঠাকুরগাঁও সদর",
    address: "ঠাকুরগাঁও রোড, ঠাকুরগাঁও সদর",
    openingHours: "তথ্য নেই",
    contactDetail: "তথ্য নেই",
    licenseNo: "THA-000603",
    licenseNote: "THA-000603 · বর্তমান অবস্থা নিশ্চিত করুন",
    hasPublishedHours: false,
    hasPublishedPhone: false,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Thakurgaon+Road+Thakurgaon+Sadar",
    sourceLabel: "Social Bangla — প্রকাশিত ফার্মেসি তালিকা",
    sourceUrl: "https://dgda.gov.bd/",
    freshnessNote:
      "তথ্য সংগ্রহ: ১৬ ডিসেম্বর ২০২৬ · সরাসরি ফোনে বা মাঠপর্যায়ে যাচাই করা হয়নি।",
  },
  {
    id: "ph-janata",
    slug: "janata-pharmacy-thakurgaon",
    name: "জনতা ফার্মেসি",
    areaKey: "sadar",
    areaLabel: "ঠাকুরগাঁও সদর",
    address: "সদর হাসপাতাল গেট সংলগ্ন, ঠাকুরগাঁও সদর",
    openingHours: "সকাল ৮টা – রাত ১১টা (প্রকাশিত)",
    phone: "+8801712004510",
    contactDetail: "০১৭১২-০০৪৫১০",
    licenseNo: "THA-000218",
    licenseNote: "THA-000218 · বর্তমান অবস্থা নিশ্চিত করুন",
    hasPublishedHours: true,
    hasPublishedPhone: true,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Thakurgaon+Sadar+Hospital",
    sourceLabel: "প্রতিষ্ঠানের প্রকাশিত তথ্য ও DGDA তালিকা",
    sourceUrl: "https://dgda.gov.bd/",
    freshnessNote:
      "তথ্য সংগ্রহ: ১৬ ডিসেম্বর ২০২৬ · প্রাপ্যতা ও সময়সূচি ফোনে নিশ্চিত করুন।",
  },
  {
    id: "ph-seba-pirganj",
    slug: "seba-medicine-corner-pirganj",
    name: "সেবা মেডিসিন কর্নার",
    areaKey: "pirganj",
    areaLabel: "পীরগঞ্জ",
    address: "পীরগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স রোড, পীরগঞ্জ",
    openingHours: "সকাল ৮টা – রাত ১০টা (প্রকাশিত)",
    phone: "+8801715883321",
    contactDetail: "০১৭১৫-৮৮৩৩২১",
    licenseNo: "THA-000412",
    licenseNote: "THA-000412 · বর্তমান অবস্থা নিশ্চিত করুন",
    hasPublishedHours: true,
    hasPublishedPhone: true,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Pirganj+Thakurgaon",
    sourceLabel: "DGDA তালিকা থেকে সংগৃহীত তৃতীয় পক্ষের তথ্য",
    sourceUrl: "https://dgda.gov.bd/",
    freshnessNote:
      "তথ্য সংগ্রহ: ১৬ ডিসেম্বর ২০২৬ · সরাসরি ফোনে বা মাঠপর্যায়ে যাচাই করা হয়নি।",
  },
  {
    id: "ph-modern-ranisankail",
    slug: "modern-pharmacy-ranisankail",
    name: "মডার্ন ফার্মেসি",
    areaKey: "ranisankail",
    areaLabel: "রাণীশংকৈল",
    address: "থানা রোড, রাণীশংকৈল বাজার, ঠাকুরগাঁও",
    openingHours: "তথ্য নেই",
    contactDetail: "তথ্য নেই",
    licenseNo: "THA-000519",
    licenseNote: "THA-000519 · বর্তমান অবস্থা নিশ্চিত করুন",
    hasPublishedHours: false,
    hasPublishedPhone: false,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Ranisankail+Thakurgaon",
    sourceLabel: "DGDA তালিকা থেকে সংগৃহীত তৃতীয় পক্ষের তথ্য",
    sourceUrl: "https://dgda.gov.bd/",
    freshnessNote:
      "তথ্য সংগ্রহ: ১৬ ডিসেম্বর ২০২৬ · সরাসরি ফোনে বা মাঠপর্যায়ে যাচাই করা হয়নি।",
  },
] as const

export function getPharmacyBySlug(slug: string): PharmacyProfile | undefined {
  return PHARMACY_PROFILES.find((item) => item.slug === slug)
}
