import type {
  AdminAuditLogRow,
  AdminDirectoryRow,
  AdminDoctorEditorData,
  AdminDoctorRow,
  AdminKpiItem,
  AdminReviewDetail,
  AdminReviewRow,
  AdminSubmissionRow,
} from "@/types/admin.type"

export const ADMIN_KPIS: readonly AdminKpiItem[] = [
  {
    id: "doctors",
    label: "ডাক্তার রেকর্ড",
    value: "৩",
    caption: "প্রকাশিত উৎসভিত্তিক প্রোফাইল",
  },
  {
    id: "clinics",
    label: "ক্লিনিক রেকর্ড",
    value: "৩",
    caption: "রেজিস্ট্রি ও উৎস যাচাই চলমান",
  },
  {
    id: "blood-banks",
    label: "ব্লাড ব্যাংক",
    value: "৩",
    caption: "রেজিস্ট্রিভুক্ত কেন্দ্র",
  },
  {
    id: "community",
    label: "কমিউনিটি পর্যালোচনা",
    value: "—",
    caption: "লাইভ তথ্যের অপেক্ষায়",
  },
] as const

export const ADMIN_RECENT_FACILITIES: readonly AdminDirectoryRow[] = [
  {
    id: "hospital-1681",
    name: "২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
    area: "হাসপাতাল",
    areaKey: "sadar",
    codeOrMeta: "DGHS 10001687",
    status: "registry-matched",
    statusLabel: "রেজিস্ট্রি মিলিত",
    editHref: "/verification",
  },
  {
    id: "alpha-diagnostic",
    name: "আলফা ডায়াগনস্টিক সেন্টার",
    area: "ডায়াগনস্টিক",
    areaKey: "sadar",
    codeOrMeta: "DGHS 10026956",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/clinics",
  },
  {
    id: "thakurgaon-blood-bank",
    name: "ঠাকুরগাঁও ব্লাড ব্যাংক",
    area: "ব্লাড ব্যাংক",
    areaKey: "sadar",
    codeOrMeta: "DGHS 10033461",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/blood-banks",
  },
] as const

export const ADMIN_CLINICS: readonly AdminDirectoryRow[] = [
  {
    id: "alpha-diagnostic",
    name: "আলফা ডায়াগনস্টিক সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "10026956",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/clinics/new",
  },
  {
    id: "new-desh-diagnostic",
    name: "নিউ দেশ ডায়াগনস্টিক সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "10032557",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/clinics/new",
  },
  {
    id: "seven-day-diagnostic",
    name: "সেভেন ডে ডায়াগনস্টিক সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "10034708",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/clinics/new",
  },
] as const

export const ADMIN_BLOOD_BANKS: readonly AdminDirectoryRow[] = [
  {
    id: "thakurgaon-bb",
    name: "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "10033461",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/blood-banks/new",
  },
  {
    id: "sondhani-bb",
    name: "সন্ধানী ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "10038917",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/blood-banks/new",
  },
  {
    id: "bandhan-bb",
    name: "বন্ধন ব্লাড ব্যাংক ও সঞ্চালন কেন্দ্র",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "10038892",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/blood-banks/new",
  },
] as const

export const ADMIN_DOCTORS: readonly AdminDoctorRow[] = [
  {
    id: "doc-1",
    slug: "dr-chandan-kumar-sen",
    name: "ডা. চন্দন কুমার সেন",
    specialty: "মেডিসিন",
    chambersLabel: "১টি প্রকাশিত",
    areaKey: "sadar",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
  },
  {
    id: "doc-2",
    slug: "dr-salma-sultana",
    name: "ডা. সালমা সুলতানা",
    specialty: "স্ত্রীরোগ ও প্রসূতি",
    chambersLabel: "১টি প্রকাশিত",
    areaKey: "sadar",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
  },
  {
    id: "doc-3",
    slug: "dr-md-abubakar-siddique",
    name: "ডা. মো. আবুবকর সিদ্দিক",
    specialty: "অর্থোপেডিক্স",
    chambersLabel: "১টি প্রকাশিত",
    areaKey: "sadar",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
  },
] as const

export const ADMIN_DOCTOR_EDITORS: Record<string, AdminDoctorEditorData> = {
  "dr-chandan-kumar-sen": {
    slug: "dr-chandan-kumar-sen",
    fullName: "ডা. চন্দন কুমার সেন",
    bmdcRegistration: "যাচাইাধীন",
    specialty: "মেডিসিন বিশেষজ্ঞ",
    qualifications: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (মেডিসিন)",
    workplace: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
    sourceUrl: "https://hris.mohfw.gov.bd/public/facility-registry",
    chambers: [
      {
        id: "ch-1",
        label: "চেম্বার ১",
        isPrimary: true,
        facilityName: "সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
        days: "শনি–বৃহস্পতি",
        startTime: "16:00",
        endTime: "20:00",
        feeAndPhone: "৭০০ টাকা · ০১৭১১-০০০০০১",
        sourceAndDate: "প্রতিষ্ঠানের প্রকাশিত তথ্য · ডিসেম্বর ২০২৬",
      },
    ],
  },
}

export const ADMIN_REVIEWS: readonly AdminReviewRow[] = [
  {
    id: "DEMO-R01",
    title: "DEMO-R01 · রিভিউ",
    entityType: "ডাক্তার",
    ratingLabel: "৪ / ৫",
    areaKey: "sadar",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
  },
  {
    id: "DEMO-R02",
    title: "DEMO-R02 · রিভিউ",
    entityType: "ক্লিনিক",
    ratingLabel: "৩ / ৫",
    areaKey: "sadar",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
  },
  {
    id: "DEMO-R03",
    title: "DEMO-R03 · অভিযোগ",
    entityType: "ব্লাড ব্যাংক",
    ratingLabel: "—",
    areaKey: "sadar",
    status: "private",
    statusLabel: "ব্যক্তিগত",
  },
] as const

export const ADMIN_REVIEW_DETAILS: Record<string, AdminReviewDetail> = {
  "DEMO-R01": {
    id: "DEMO-R01",
    title: "DEMO-R01 · রিভিউ",
    notice: "প্রদর্শনী মডারেশন নমুনা · কোনো বাস্তব ডাক্তার রিভিউ নয়",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
    ratingLabel: "৪ / ৫",
    rawComment:
      "কাউন্টার এবং অপেক্ষার সময় সম্পর্কে আরও পরিষ্কার নির্দেশনা থাকলে সুবিধা হতো।",
    redactedText:
      "কাউন্টার এবং অপেক্ষার সময় সম্পর্কে আরও পরিষ্কার নির্দেশনা থাকলে সুবিধা হতো।",
    entityAndChamber: "ডা. চন্দন কুমার সেন · সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
  },
  "DEMO-R02": {
    id: "DEMO-R02",
    title: "DEMO-R02 · রিভিউ",
    notice: "প্রদর্শনী মডারেশন নমুনা · কোনো বাস্তব ক্লিনিক রিভিউ নয়",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
    ratingLabel: "৩ / ৫",
    rawComment:
      "রিপোর্ট ডেলিভারির সময় কিছুটা দেরি হয়েছে, তবে স্টাফদের আচরণ ভালো ছিল।",
    redactedText:
      "রিপোর্ট ডেলিভারির সময় কিছুটা দেরি হয়েছে, তবে স্টাফদের আচরণ ভালো ছিল।",
    entityAndChamber: "আলফা ডায়াগনস্টিক সেন্টার · ঠাকুরগাঁও সদর",
  },
  "DEMO-R03": {
    id: "DEMO-R03",
    title: "DEMO-R03 · অভিযোগ",
    notice: "অভিযোগ সবসময় ব্যক্তিগত মডারেশন কিউতে থাকে, পাবলিক রেটিংয়ে যুক্ত হয় না",
    status: "private",
    statusLabel: "ব্যক্তিগত",
    ratingLabel: "—",
    rawComment: "সার্ভিস চার্জ সম্পর্কে আগে থেকে পরিষ্কার তথ্য জানানো হয়নি।",
    redactedText: "সার্ভিস চার্জ সম্পর্কে আগে থেকে পরিষ্কার তথ্য জানানো হয়নি।",
    entityAndChamber: "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
  },
}

export const ADMIN_AUDIT_LOGS: readonly AdminAuditLogRow[] = [
  {
    id: "aud-1",
    eventLabel: "উৎস যাচাই",
    recordCode: "হাসপাতাল ১৬৮১",
    actorRole: "ডাটা পর্যালোচক",
    areaKey: "sadar",
    status: "registry-matched",
    statusLabel: "রেজিস্ট্রি মিলিত",
    href: "/verification",
  },
  {
    id: "aud-2",
    eventLabel: "রিভিউ গৃহীত",
    recordCode: "DEMO-R01",
    actorRole: "মডারেটর",
    areaKey: "sadar",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
    href: "/reviews/DEMO-R01",
  },
  {
    id: "aud-3",
    eventLabel: "সংশোধন প্রস্তাবিত",
    recordCode: "DEMO-C01",
    actorRole: "তথ্যদাতা",
    areaKey: "sadar",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
    href: "/submissions",
  },
] as const

export const ADMIN_SUBMISSIONS: readonly AdminSubmissionRow[] = [
  {
    id: "sub-1",
    title: "আলফা ডায়াগনস্টিক — CBC পরীক্ষার মূল্য",
    kindLabel: "সংশোধন অনুরোধ",
    changeSummary: "আগের: ৪০০ টাকা → প্রস্তাবিত: ৪৫০ টাকা",
    areaKey: "sadar",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
  },
  {
    id: "sub-2",
    title: "জনতা ফার্মেসি (পীরগঞ্জ)",
    kindLabel: "নতুন তথ্য যোগ",
    changeSummary: "পীরগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স রোড · লাইসেন্স THA-000412",
    areaKey: "pirganj",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
  },
] as const

export const ADMIN_VERIFICATION_RECORD = {
  facilityName: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
  publishedContact: "০১৭০১-২৪৮২৪৫",
  registryCode: "10001687",
  officialSource: "DGHS Facility Registry",
  lastVerification: "এখনো নিশ্চিত হয়নি",
} as const

