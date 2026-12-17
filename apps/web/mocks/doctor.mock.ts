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

export const DOCTOR_PROFILES: readonly DoctorProfileDetail[] = [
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
    ratingLabel: "৪.৫ / ৫ · ২ রিভিউ",
    imageSrc: "/images/home/doctor-1.jpg",
    imageAlt: "ডা. চন্দন কুমার সেনের প্রতীকী ছবি",
    hasChamberInfo: true,
    hasPublishedSchedule: true,
    isVerifiedProfile: false,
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
        serialPhone: "চেম্বারে নিশ্চিত করুন",
        visitFee: "তথ্য নেই",
      },
    ],
    defaultReviews: [
      {
        id: "rev-chandan-1",
        authorName: "মো. রাশেদুল ইসলাম",
        rating: 5,
        visitContext: "চেম্বার পরামর্শ",
        comment:
          "রোগীর কথা মনোযোগ দিয়ে শোনেন এবং অপ্রয়োজনীয় পরীক্ষা দেন না। সিরিয়াল পেতে বিকালের দিকে আগেই যোগাযোগ করা ভালো।",
        createdAtLabel: "১২ ডিসেম্বর ২০২৬",
      },
      {
        id: "rev-chandan-2",
        authorName: "নাজমুন নাহার",
        rating: 4,
        visitContext: "ফলো-আপ",
        comment:
          "ওষুধ ও পথ্য সম্পর্কে স্পষ্টভাবে বুঝিয়ে দিয়েছেন। সন্ধ্যায় অপেক্ষার সময় কিছুটা বেশি ছিল।",
        createdAtLabel: "০৮ ডিসেম্বর ২০২৬",
      },
    ],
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
    ratingLabel: "৫.০ / ৫ · ১ রিভিউ",
    imageSrc: "/images/home/doctor-2.jpg",
    imageAlt: "ডা. সালমা সুলতানার প্রতীকী ছবি",
    hasChamberInfo: true,
    hasPublishedSchedule: true,
    isVerifiedProfile: false,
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
        serialPhone: "চেম্বারে নিশ্চিত করুন",
        visitFee: "তথ্য নেই",
      },
    ],
    defaultReviews: [
      {
        id: "rev-salma-1",
        authorName: "তানিয়া আক্তার",
        rating: 5,
        visitContext: "প্রসূতি পরামর্শ",
        comment:
          "অত্যন্ত যত্নসহকারে পরামর্শ দেন এবং জরুরি প্রশ্নগুলোর উত্তর ধৈর্য ধরে বুঝিয়ে দেন।",
        createdAtLabel: "১০ ডিসেম্বর ২০২৬",
      },
    ],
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
    ratingLabel: "এখনও রেটিং নেই · ০ রিভিউ",
    imageSrc: "/images/home/doctor-3.jpg",
    imageAlt: "ডা. মো. আবুবকর সিদ্দিকের প্রতীকী ছবি",
    hasChamberInfo: true,
    hasPublishedSchedule: false,
    isVerifiedProfile: false,
    registrationNumber: "যাচাইাধীন",
    workplace: "চেম্বার: সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
    chamberStatusNote: "প্রকাশিত তথ্য নেই",
    chambers: [
      {
        id: "ch-seba-abubakar",
        chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        locationLabel: "ঠাকুরগাঁও সদর · প্রকাশিত চেম্বার তথ্য",
        mapsUrl:
          "https://www.google.com/maps/search/?api=1&query=Seba%20Diagnostic%20Centre%20Thakurgaon",
        days: "তথ্য নিশ্চিত নয়",
        hours: "চেম্বারে নিশ্চিত করুন",
        serialPhone: "প্রকাশিত তথ্য নেই",
        visitFee: "তথ্য নেই",
      },
    ],
    defaultReviews: [],
  },
] as const

export const DOCTOR_DIRECTORY_ITEMS: readonly DoctorDirectoryItem[] =
  DOCTOR_PROFILES
