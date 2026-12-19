import { createDemoReviews } from "@/mocks/review-demo.mock"
import type {
  DoctorDirectoryItem,
  DoctorFilterOption,
  DoctorProfileDetail,
  DoctorSortOption,
  DoctorUpazilaOption,
} from "@/types/doctor.type"

export const DOCTOR_SPECIALTY_FILTERS: readonly DoctorFilterOption[] = [
  { id: "medicine", label: "মেডিসিন" },
  { id: "pediatrics", label: "শিশু" },
  { id: "orthopedics", label: "অর্থোপেডিক" },
  { id: "gynecology", label: "গাইনি ও প্রসূতি" },
  { id: "ophthalmology", label: "চক্ষু" },
  { id: "surgery", label: "সার্জারি" },
] as const

export const DOCTOR_AREA_FILTERS: readonly DoctorFilterOption[] = [
  { id: "sadar", label: "ঠাকুরগাঁও সদর" },
  { id: "other-upazila", label: "অন্যান্য উপজেলা" },
] as const

export const DOCTOR_INFO_TYPE_FILTERS: readonly DoctorFilterOption[] = [
  { id: "chamber", label: "চেম্বারের তথ্য" },
  { id: "schedule", label: "প্রকাশিত সময়সূচি" },
  { id: "verified", label: "যাচাইকৃত প্রোফাইল" },
] as const

export const DOCTOR_UPAZILA_OPTIONS: readonly DoctorUpazilaOption[] = [
  { value: "all", label: "উপজেলা: সব" },
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
  { value: "baliadangi", label: "বালিয়াডাঙ্গী" },
  { value: "haripur", label: "হরিপুর" },
] as const

export const DOCTOR_SORT_OPTIONS: readonly DoctorSortOption[] = [
  { value: "name", label: "নাম অনুযায়ী" },
  { value: "specialty", label: "বিভাগ অনুযায়ী" },
] as const

export const DOCTOR_PROFILES: readonly (DoctorProfileDetail & {
  readonly demoReviews: ReturnType<typeof createDemoReviews>
})[] = [
  {
    id: "doc-chandan-sen",
    slug: "dr-chandan-kumar-sen",
    name: "ডা. চন্দন কুমার সেন",
    initials: "চস",
    specialty: "মেডিসিন বিশেষজ্ঞ",
    specialtyKey: "medicine",
    upazilaKey: "sadar",
    areaCategory: "sadar",
    chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (মেডিসিন)",
    ratingLabel: "এখনো কোনো অনুমোদিত রেটিং নেই · ০ রিভিউ",
    hasChamberInfo: true,
    hasPublishedSchedule: true,
    isVerifiedProfile: false,
    imageSrc: "/images/home/doctor-1.jpg",
    imageAlt: "ডা. চন্দন কুমার সেনের চেম্বার ও চিকিৎসাসেবার প্রতীকী ছবি",
    registrationNumber: "যাচাইাধীন",
    workplace: "চেম্বার: সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
    chamberStatusNote: "শনি–বৃহস্পতি · বিকাল ৪টা – রাত ৮টা",
    chambers: [
      {
        id: "ch-seba-chandan",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        locationLabel: "ঠাকুরগাঁও সদর · প্রকাশিত চেম্বার তথ্য",
        mapsUrl:
          "https://www.google.com/maps/search/?api=1&query=Seba%20Diagnostic%20Centre%20Thakurgaon",
        days: "শনি – বৃহস্পতি",
        hours: "বিকাল ৪:০০ – রাত ৮:০০ (যাচাই করুন)",
        serialPhone: "01XXX-XXXXXX (ডেমো)",
        visitFee: "৳৮০০ (ডেমো)",
      },
    ],
    defaultReviews: [],
    demoReviews: createDemoReviews("doc-chandan-sen"),
  },
  {
    id: "doc-salma-sultana",
    slug: "dr-salma-sultana",
    name: "ডা. সালমা সুলতানা",
    initials: "সস",
    specialty: "গাইনি ও প্রসূতি বিশেষজ্ঞ",
    specialtyKey: "gynecology",
    upazilaKey: "sadar",
    areaCategory: "sadar",
    chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (গাইনি ও অবস)",
    ratingLabel: "এখনো কোনো অনুমোদিত রেটিং নেই · ০ রিভিউ",
    hasChamberInfo: true,
    hasPublishedSchedule: true,
    isVerifiedProfile: false,
    imageSrc: "/images/home/doctor-2.jpg",
    imageAlt: "ডা. সালমা সুলতানার চেম্বার ও চিকিৎসাসেবার প্রতীকী ছবি",
    registrationNumber: "যাচাইাধীন",
    workplace: "চেম্বার: সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
    chamberStatusNote: "রবি–বৃহস্পতি · বিকাল ৩টা – সন্ধ্যা ৭টা",
    chambers: [
      {
        id: "ch-seba-salma",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        locationLabel: "ঠাকুরগাঁও সদর · প্রকাশিত চেম্বার তথ্য",
        mapsUrl:
          "https://www.google.com/maps/search/?api=1&query=Seba%20Diagnostic%20Centre%20Thakurgaon",
        days: "রবি – বৃহস্পতি",
        hours: "বিকাল ৩:০০ – সন্ধ্যা ৭:০০ (যাচাই করুন)",
        serialPhone: "01XXX-XXXXXX (ডেমো)",
        visitFee: "৳৮০০ (ডেমো)",
      },
    ],
    defaultReviews: [],
    demoReviews: createDemoReviews("doc-salma-sultana"),
  },
  {
    id: "doc-abubakar-siddique",
    slug: "dr-md-abubakar-siddique-dipu",
    name: "ডা. মো. আবুবকর সিদ্দিক (দিপু)",
    initials: "আস",
    specialty: "অর্থোপেডিক বিশেষজ্ঞ",
    specialtyKey: "orthopedics",
    upazilaKey: "sadar",
    areaCategory: "sadar",
    chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
    degrees: "এমবিবিএস, বিসিএস (স্বাস্থ্য)",
    ratingLabel: "এখনো কোনো অনুমোদিত রেটিং নেই · ০ রিভিউ",
    hasChamberInfo: true,
    hasPublishedSchedule: false,
    isVerifiedProfile: false,
    imageSrc: "/images/home/doctor-3.jpg",
    imageAlt: "ডা. মো. আবুবকর সিদ্দিক (দিপু)-এর চেম্বার ও চিকিৎসাসেবার প্রতীকী ছবি",
    registrationNumber: "যাচাইাধীন",
    workplace: "চেম্বার: সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
    chamberStatusNote: "শনি–বৃহস্পতি · বিকাল ৫টা – রাত ৮টা (ডেমো)",
    chambers: [
      {
        id: "ch-seba-abubakar",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        locationLabel: "ঠাকুরগাঁও সদর · প্রকাশিত চেম্বার তথ্য",
        mapsUrl:
          "https://www.google.com/maps/search/?api=1&query=Seba%20Diagnostic%20Centre%20Thakurgaon",
        days: "শনি – বৃহস্পতি (ডেমো)",
        hours: "বিকাল ৫টা – রাত ৮টা (ডেমো)",
        serialPhone: "01XXX-XXXXXX (ডেমো)",
        visitFee: "৳৮০০ (ডেমো)",
      },
    ],
    defaultReviews: [],
    demoReviews: createDemoReviews("doc-abubakar-siddique"),
  },
] as const

export const DOCTOR_DIRECTORY_ITEMS: readonly DoctorDirectoryItem[] =
  DOCTOR_PROFILES
