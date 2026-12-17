import type {
  BloodBankAreaOption,
  BloodBankDetailProfile,
  BloodBankDirectoryItem,
  BloodBankFilterOption,
  BloodBankServiceFeeItem,
} from "@/types/blood-bank.type"

export const BLOOD_BANK_AREA_OPTIONS: readonly BloodBankAreaOption[] = [
  { value: "all", label: "উপজেলা: সব" },
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
  { value: "baliadangi", label: "বালিয়াডাঙ্গী" },
  { value: "haripur", label: "হরিপুর" },
] as const

export const BLOOD_BANK_AREA_FILTERS: readonly BloodBankFilterOption[] = [
  { id: "sadar", label: "ঠাকুরগাঁও সদর" },
  { id: "other-upazila", label: "অন্যান্য উপজেলা" },
] as const

export const BLOOD_BANK_TYPE_FILTERS: readonly BloodBankFilterOption[] = [
  { id: "transfusion-center", label: "রক্ত পরিসঞ্চালন কেন্দ্র" },
  { id: "blood-bank", label: "ব্লাড ব্যাংক" },
] as const

const SHARED_DEMO_SERVICES: readonly BloodBankServiceFeeItem[] = [
  {
    id: "blood-grouping",
    serviceName: "রক্তের গ্রুপ নির্ণয় (ABO ও Rh টাইপিং)",
    publishedFee: "৳১০০ (সেবা চার্জ — ডেমো)",
    sourceAndVerification: "ডেমো তথ্য · সরাসরি কেন্দ্রে যাচাইযোগ্য",
  },
  {
    id: "cross-matching",
    serviceName: "ক্রস ম্যাচিং ও কম্প্যাটিবিলিটি পরীক্ষা",
    publishedFee: "৳৩৫০ (সেবা চার্জ — ডেমো)",
    sourceAndVerification: "ডেমো তথ্য · সরাসরি কেন্দ্রে যাচাইযোগ্য",
  },
  {
    id: "screening-panel",
    serviceName: "রক্ত স্ক্রিনিং (HBV, HCV, HIV, Syphilis, Malaria)",
    publishedFee: "৳৮০০ (স্ক্রিনিং ফি — ডেমো)",
    sourceAndVerification: "ডেমো তথ্য · সরাসরি কেন্দ্রে যাচাইযোগ্য",
  },
  {
    id: "transfusion-bag-charge",
    serviceName: "ব্লাড ব্যাগ ও পরিসঞ্চালন প্রক্রিয়াকরণ চার্জ",
    publishedFee: "৳৪৫০ (প্রক্রিয়াকরণ ফি — ডেমো)",
    sourceAndVerification: "ডেমো তথ্য · রক্ত কেনাবেচা প্রযোজ্য নয়",
  },
] as const

const SHARED_TERMS_AND_CONDITIONS: readonly string[] = [
  "প্রকাশিত ফি কেবল পরীক্ষা, স্ক্রিনিং ও পরিসঞ্চালন সেবা চার্জ; রক্ত কেনাবেচা সম্পূর্ণ নিষিদ্ধ।",
  "রক্ত গ্রহণের জন্য নিবন্ধিত চিকিৎসকের লিখিত চাহিদাপত্র (requisition) ও রোগীর রক্তের গ্রুপ রিপোর্ট সঙ্গে আনতে হবে।",
  "ইমার্জেন্সি বা নিয়মিত প্রয়োজনে রক্তের প্রাপ্যতা ও সময়সূচি সরাসরি কেন্দ্র থেকে নিশ্চিত করতে হবে।",
  "স্ক্রিনিং ও ক্রস ম্যাচিং সম্পন্ন হতে সাধারণত ৩০–৬০ মিনিট সময় লাগতে পারে।",
] as const

export const BLOOD_BANK_DETAIL_PROFILES: readonly BloodBankDetailProfile[] = [
  {
    id: "thakurgaon-blood-bank",
    slug: "thakurgaon-blood-bank-and-transfusion-center",
    name: "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    facilityType: "transfusion-center",
    dghsCode: "10033461",
    ratingText: "এখনও রেটিং নেই · ০ রিভিউ",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Thakurgaon%20Blood%20Bank%20and%20Transfusion%20Center%20Thakurgaon",
    address: "ঠাকুরগাঁও সদর, ঠাকুরগাঁও",
    contactInfo: "thakurgaonbloodbank1@gmail.com",
    serviceHours: "প্রকাশিত নয় (সরাসরি ফোনে নিশ্চিত করুন)",
    registrationNote: "DGHS কোড: 10033461 · লাইসেন্সের বর্তমান অবস্থা নিশ্চিত করুন",
    services: SHARED_DEMO_SERVICES,
    termsAndConditions: SHARED_TERMS_AND_CONDITIONS,
    sourceUrl:
      "https://hris.mohfw.gov.bd/public/facility-registry/facilities/33049/profile",
    approvedReviews: [],
  },
  {
    id: "sondhani-blood-bank",
    slug: "sondhani-blood-bank-and-transfusion-center",
    name: "সন্ধানী ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    facilityType: "transfusion-center",
    dghsCode: "10038917",
    ratingText: "এখনও রেটিং নেই · ০ রিভিউ",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Sondhani%20Blood%20Bank%20Thakurgaon",
    address: "ঠাকুরগাঁও সদর, ঠাকুরগাঁও",
    contactInfo: "কেন্দ্রে সরাসরি যোগাযোগ করুন",
    serviceHours: "প্রকাশিত নয় (সরাসরি নিশ্চিত করুন)",
    registrationNote: "DGHS কোড: 10038917 · লাইসেন্সের বর্তমান অবস্থা নিশ্চিত করুন",
    services: SHARED_DEMO_SERVICES,
    termsAndConditions: SHARED_TERMS_AND_CONDITIONS,
    sourceUrl: "https://hris.mohfw.gov.bd/public/facility-registry",
    approvedReviews: [],
  },
  {
    id: "bandhan-blood-bank",
    slug: "bandhan-blood-bank-and-transfusion-center",
    name: "বন্ধন ব্লাড ব্যাংক ও সঞ্চালন কেন্দ্র",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    facilityType: "blood-bank",
    dghsCode: "10038892",
    ratingText: "এখনও রেটিং নেই · ০ রিভিউ",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Bandhan%20Blood%20Bank%20Thakurgaon",
    address: "ঠাকুরগাঁও সদর, ঠাকুরগাঁও",
    contactInfo: "কেন্দ্রে সরাসরি যোগাযোগ করুন",
    serviceHours: "প্রকাশিত নয় (সরাসরি নিশ্চিত করুন)",
    registrationNote: "DGHS কোড: 10038892 · লাইসেন্সের বর্তমান অবস্থা নিশ্চিত করুন",
    services: SHARED_DEMO_SERVICES,
    termsAndConditions: SHARED_TERMS_AND_CONDITIONS,
    sourceUrl: "https://hris.mohfw.gov.bd/public/facility-registry",
    approvedReviews: [],
  },
] as const

export const BLOOD_BANK_DIRECTORY_ITEMS: readonly BloodBankDirectoryItem[] =
  BLOOD_BANK_DETAIL_PROFILES

export function findBloodBankBySlug(
  slug: string,
): BloodBankDetailProfile | undefined {
  return BLOOD_BANK_DETAIL_PROFILES.find((item) => item.slug === slug)
}
