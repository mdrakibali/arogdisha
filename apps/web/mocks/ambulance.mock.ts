import type {
  AmbulanceAreaOption,
  AmbulanceDetailProfile,
  AmbulanceFilterOption,
} from "@/types/ambulance.type"

export const AMBULANCE_AREA_OPTIONS: readonly AmbulanceAreaOption[] = [
  { value: "all", label: "উপজেলা: সব" },
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
  { value: "baliadangi", label: "বালিয়াডাঙ্গী" },
  { value: "haripur", label: "হরিপুর" },
] as const

export const AMBULANCE_AREA_FILTERS: readonly AmbulanceFilterOption[] = [
  { id: "sadar", label: "সদর" },
  { id: "other-upazila", label: "অন্যান্য উপজেলা" },
] as const

export const AMBULANCE_INFO_FILTERS: readonly AmbulanceFilterOption[] = [
  { id: "contact", label: "যোগাযোগ" },
  { id: "fare", label: "ভাড়া" },
  { id: "vehicle-type", label: "গাড়ির ধরন" },
] as const

export const AMBULANCE_PROFILES: readonly AmbulanceDetailProfile[] = [
  {
    id: "general-hospital-ambulance",
    slug: "thakurgaon-250-bed-general-hospital",
    name: "২৫০ শয্যা জেনারেল হাসপাতাল",
    detailTitle: "হাসপাতালের অ্যাম্বুলেন্স যোগাযোগ",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    contactSummary: "হাসপাতালের যোগাযোগ: 01701248245",
    phone: "01701248245",
    serviceAreaNote: "ঠাকুরগাঁও সদর · প্রাপ্যতা নিশ্চিত করুন",
    contactDetail: "01701248245 (হাসপাতালের প্রকাশিত ফোন)",
    vehicleType: "যাচাইাধীন",
    publishedFare: "তথ্য নেই",
    hasContact: true,
    hasFare: false,
    hasVehicleType: false,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Thakurgaon%20250%20Bed%20General%20Hospital",
    sourceLabel: "DGHS Facility Registry — হাসপাতালের অফিসিয়াল যোগাযোগ",
    sourceUrl:
      "https://hris.mohfw.gov.bd/public/facility-registry/facilities/1681/profile?tab=detailed-information",
  },
  {
    id: "national-emergency-999",
    slug: "national-emergency-999",
    name: "জাতীয় জরুরি সেবা ৯৯৯",
    detailTitle: "জাতীয় জরুরি সেবা ৯৯৯ — অ্যাম্বুলেন্স সহায়তা",
    area: "সরকারি জরুরি সহায়তা",
    areaKey: "sadar",
    contactSummary: "জরুরি অ্যাম্বুলেন্স সহায়তার জন্য কল",
    phone: "999",
    serviceAreaNote: "সমগ্র ঠাকুরগাঁও জেলা · ২৪ ঘণ্টা জরুরি সেবা",
    contactDetail: "৯৯৯ (টোল-ফ্রি সরকারি জরুরি হেল্পলাইন)",
    vehicleType: "জরুরি অ্যাম্বুলেন্স সমন্বয়",
    publishedFare: "সরকারি ও প্রযোজ্য নিয়ম অনুযায়ী",
    hasContact: true,
    hasFare: true,
    hasVehicleType: true,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Thakurgaon%20Bangladesh",
    sourceLabel: "বাংলাদেশ পুলিশ ও জাতীয় জরুরি সেবা ৯৯৯",
    sourceUrl: "https://nhd.gov.bd/",
  },
  {
    id: "pirganj-health-complex-ambulance",
    slug: "pirganj-upazila-health-complex",
    name: "পীরগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স (ডেমো)",
    detailTitle: "পীরগঞ্জ উপজেলা অ্যাম্বুলেন্স যোগাযোগ (ডেমো)",
    area: "পীরগঞ্জ",
    areaKey: "pirganj",
    contactSummary: "ডেমো যোগাযোগ: 01700000991 · এসি / নন-এসি অ্যাম্বুলেন্স",
    phone: "01700000991",
    serviceAreaNote: "পীরগঞ্জ ও পার্শ্ববর্তী এলাকা (ডেমো)",
    contactDetail: "01700000991 (ডেমো নম্বর — সরাসরি যাচাইযোগ্য)",
    vehicleType: "নন-এসি অক্সিজেন সাপোর্ট অ্যাম্বুলেন্স (ডেমো)",
    publishedFare: "জেলা সদর পর্যন্ত আনুমানিক ৳১,২০০–৳১,৫০০ (ডেমো)",
    hasContact: true,
    hasFare: true,
    hasVehicleType: true,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Pirganj%20Upazila%20Health%20Complex%20Thakurgaon",
    sourceLabel: "ডেমো তথ্য — মাঠপর্যায়ে যাচাই করা হয়নি",
    sourceUrl:
      "https://hris.mohfw.gov.bd/public/facility-registry/facilities/1681/profile?tab=detailed-information",
  },
] as const

export function findAmbulanceBySlug(
  slug: string,
): AmbulanceDetailProfile | undefined {
  return AMBULANCE_PROFILES.find((item) => item.slug === slug)
}

