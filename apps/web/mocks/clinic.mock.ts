import type {
  ClinicAreaOption,
  ClinicProfileDetail,
  ClinicFilterOption,
  ClinicSortOption,
  ClinicTestPrice,
} from "@/types/clinic.type"

export const CLINIC_CATEGORY_FILTERS: readonly ClinicFilterOption[] = [
  { id: "x-ray", label: "X-ray" },
  { id: "ultrasound", label: "আলট্রাসনোগ্রাম" },
  { id: "pathology", label: "প্যাথলজি" },
  { id: "blood", label: "রক্ত পরীক্ষা" },
] as const

export const CLINIC_AREA_FILTERS: readonly ClinicFilterOption[] = [
  { id: "sadar", label: "সদর" },
  { id: "pirganj", label: "পীরগঞ্জ" },
  { id: "other-upazila", label: "অন্যান্য উপজেলা" },
] as const

export const CLINIC_INFO_FILTERS: readonly ClinicFilterOption[] = [
  { id: "published-price", label: "প্রকাশিত মূল্য" },
  { id: "verified", label: "যাচাইকৃত তথ্য" },
] as const

export const CLINIC_AREA_OPTIONS: readonly ClinicAreaOption[] = [
  { value: "all", label: "উপজেলা: সব" },
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
  { value: "baliadangi", label: "বালিয়াডাঙ্গী" },
  { value: "haripur", label: "হরিপুর" },
] as const

export const CLINIC_SORT_OPTIONS: readonly ClinicSortOption[] = [
  { value: "name", label: "নাম অনুযায়ী" },
  { value: "area", label: "এলাকা অনুযায়ী" },
] as const

export const CLINIC_DIRECTORY_ITEMS: readonly ClinicProfileDetail[] = [
  {
    id: "sample-diagnostic-1",
    name: "নমুনা ডায়াগনস্টিক প্রতিষ্ঠান ১",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    category: "diagnostic",
    serviceKeys: ["x-ray", "ultrasound", "pathology", "blood"],
    dghsCode: null,
    isSample: true,
    hasPublishedPrice: false,
    isVerified: false,
    imageSrc: "/images/clinics/diagnostic-room-1.webp",
    imageAlt: "ডায়াগনস্টিক ল্যাবের প্রতীকী ছবি",
    mapsUrl: null,
    approvedReviews: [],
  },
  {
    id: "sample-diagnostic-2",
    name: "নমুনা ডায়াগনস্টিক প্রতিষ্ঠান ২",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    category: "diagnostic",
    serviceKeys: ["x-ray", "ultrasound", "pathology", "blood"],
    dghsCode: null,
    isSample: true,
    hasPublishedPrice: false,
    isVerified: false,
    imageSrc: "/images/clinics/diagnostic-room-2.webp",
    imageAlt: "ডায়াগনস্টিক সেন্টারের প্রতীকী ছবি",
    mapsUrl: null,
    approvedReviews: [],
  },
  {
    id: "sample-diagnostic-3",
    name: "নমুনা ডায়াগনস্টিক প্রতিষ্ঠান ৩",
    area: "তাঁতিপাড়া, ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    category: "diagnostic",
    serviceKeys: ["x-ray", "ultrasound", "pathology", "blood"],
    dghsCode: null,
    isSample: true,
    hasPublishedPrice: false,
    isVerified: false,
    imageSrc: "/images/clinics/diagnostic-room-1.webp",
    imageAlt: "ডায়াগনস্টিক সেন্টারের প্রতীকী ছবি",
    mapsUrl: null,
    approvedReviews: [],
  },
] as const

export const CLINIC_TEST_PRICES: readonly ClinicTestPrice[] = [
  {
    testName: "CBC",
    method: null,
    priceBdt: null,
    unit: null,
    source: null,
    lastVerifiedAt: null,
  },
  {
    testName: "Chest X-ray",
    method: "PA",
    priceBdt: null,
    unit: null,
    source: null,
    lastVerifiedAt: null,
  },
  {
    testName: "আলট্রাসনোগ্রাম",
    method: null,
    priceBdt: null,
    unit: null,
    source: null,
    lastVerifiedAt: null,
  },
] as const
