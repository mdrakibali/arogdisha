import type {
  DiagnosticPreviewItem,
  DoctorPreviewItem,
} from "@/types/home.type"

export const HOME_DOCTOR_PREVIEWS: readonly DoctorPreviewItem[] = [
  {
    id: "doc-chandan-sen",
    name: "ডা. চন্দন কুমার সেন",
    initials: "চস",
    specialty: "মেডিসিন বিশেষজ্ঞ",
    chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
    href: "/doctors",
  },
  {
    id: "doc-salma-sultana",
    name: "ডা. সালমা সুলতানা",
    initials: "সস",
    specialty: "গাইনি ও প্রসূতি বিশেষজ্ঞ",
    chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
    href: "/doctors",
  },
  {
    id: "doc-abubakar-siddique",
    name: "ডা. মো. আবুবকর সিদ্দিক (দিপু)",
    initials: "আস",
    specialty: "অর্থোপেডিক বিশেষজ্ঞ",
    chamberName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
    href: "/doctors",
  },
] as const

export const HOME_DIAGNOSTIC_PREVIEWS: readonly DiagnosticPreviewItem[] = [
  {
    id: "sample-diagnostic-1",
    name: "নমুনা ডায়াগনস্টিক প্রতিষ্ঠান ১",
    location: "ঠাকুরগাঁও সদর — নমুনা এলাকা",
    dghsCode: null,
    testStatusLabel: "পরীক্ষার তালিকা: তথ্য পাওয়া যায়নি",
    verificationLabel: "উদাহরণ তথ্য",
    imageSrc: "/images/clinics/diagnostic-room-1.webp",
    imageAlt: "ডায়াগনস্টিক ল্যাবের প্রতীকী ছবি",
    href: "/clinics",
  },
  {
    id: "sample-diagnostic-2",
    name: "নমুনা ডায়াগনস্টিক প্রতিষ্ঠান ২",
    location: "ঠাকুরগাঁও সদর — নমুনা এলাকা",
    dghsCode: null,
    testStatusLabel: "পরীক্ষার তালিকা: তথ্য পাওয়া যায়নি",
    verificationLabel: "উদাহরণ তথ্য",
    imageSrc: "/images/clinics/diagnostic-room-2.webp",
    imageAlt: "এক্স-রে কক্ষের প্রতীকী ছবি",
    href: "/clinics",
  },
  {
    id: "sample-diagnostic-3",
    name: "নমুনা ডায়াগনস্টিক প্রতিষ্ঠান ৩",
    location: "ঠাকুরগাঁও সদর — নমুনা এলাকা",
    dghsCode: null,
    testStatusLabel: "পরীক্ষার তালিকা: তথ্য পাওয়া যায়নি",
    verificationLabel: "উদাহরণ তথ্য",
    imageSrc: "/images/clinics/diagnostic-room-1.webp",
    imageAlt: "ডায়াগনস্টিক ল্যাবের প্রতীকী ছবি",
    href: "/clinics",
  },
] as const
