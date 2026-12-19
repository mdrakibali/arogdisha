import type {
  ClinicAreaOption,
  ClinicProfileDetail,
  ClinicFilterOption,
  ClinicSortOption,
} from "@/types/clinic.type"

import type { DemoReviewItem } from "@/types/review.type"

import { createClinicDemoDetails } from "@/mocks/clinic-demo.mock"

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

export const CLINIC_DIRECTORY_ITEMS: readonly (ClinicProfileDetail & {
  readonly demoReviews: readonly DemoReviewItem[]
})[] = [
  {
    id: "sample-diagnostic-1",
    name: "আলফা ডায়াগনস্টিক সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    category: "diagnostic",
    serviceKeys: ["x-ray", "ultrasound", "pathology", "blood"],
    dghsCode: "10026956",
    hasPublishedPrice: false,
    isVerified: false,
    imageSrc: "/images/home/diagnostic-alpha.png",
    imageAlt: "ডায়াগনস্টিক সেবার প্রতীকী ছবি",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Alpha%20Diagnostic%20Center%20Thakurgaon",
    ...createClinicDemoDetails(
      "sample-diagnostic-1",
      "ঠাকুরগাঁও সদর",
      0,
      "alphadiagnostic2016@gmail.com",
    ),
    approvedReviews: [],
  },
  {
    id: "sample-diagnostic-2",
    name: "নিউ দেশ ডায়াগনস্টিক সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    category: "diagnostic",
    serviceKeys: ["x-ray", "ultrasound", "pathology", "blood"],
    dghsCode: "10032557",
    hasPublishedPrice: false,
    isVerified: false,
    imageSrc: "/images/home/diagnostic-new-desh.png",
    imageAlt: "ডায়াগনস্টিক সেবার প্রতীকী ছবি",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=New%20Desh%20Diagnostic%20Centre%20Thakurgaon",
    ...createClinicDemoDetails(
      "sample-diagnostic-2",
      "ঠাকুরগাঁও সদর",
      1,
      "deshxrayclinic2018@gmail.com",
    ),
    approvedReviews: [],
  },
  {
    id: "sample-diagnostic-3",
    name: "সেভেন ডে ডায়াগনস্টিক সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    category: "diagnostic",
    serviceKeys: ["x-ray", "ultrasound", "pathology", "blood"],
    dghsCode: "10034708",
    hasPublishedPrice: false,
    isVerified: false,
    imageSrc: "/images/home/diagnostic-seven-day.png",
    imageAlt: "ডায়াগনস্টিক সেবার প্রতীকী ছবি",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Seven%20Day%20Diagnostic%20Centre%20Thakurgaon",
    ...createClinicDemoDetails(
      "sample-diagnostic-3",
      "ঠাকুরগাঁও সদর",
      2,
      "7daynd@gmail.com",
    ),
    approvedReviews: [],
  },
] as const
