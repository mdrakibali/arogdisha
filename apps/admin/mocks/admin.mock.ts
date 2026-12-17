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
    editHref: "/clinics/alpha-diagnostic",
  },
  {
    id: "new-desh-diagnostic",
    name: "নিউ দেশ ডায়াগনস্টিক সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "10032557",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/clinics/new-desh-diagnostic",
  },
  {
    id: "seven-day-diagnostic",
    name: "সেভেন ডে ডায়াগনস্টিক সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "10034708",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/clinics/seven-day-diagnostic",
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
    editHref: "/blood-banks/thakurgaon-bb",
  },
  {
    id: "sondhani-bb",
    name: "সন্ধানী ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "10038917",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/blood-banks/sondhani-bb",
  },
  {
    id: "bandhan-bb",
    name: "বন্ধন ব্লাড ব্যাংক ও সঞ্চালন কেন্দ্র",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "10038892",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/blood-banks/bandhan-bb",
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
    entityCategory: "doctor",
    entityType: "ডাক্তার",
    targetName: "ডা. চন্দন কুমার সেন",
    targetWebUrl: "http://127.0.0.1:3000/doctors/dr-chandan-kumar-sen",
    ratingLabel: "৪ / ৫",
    areaKey: "sadar",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
  },
  {
    id: "DEMO-R02",
    title: "DEMO-R02 · রিভিউ",
    entityCategory: "clinic",
    entityType: "ক্লিনিক ও ডায়াগনস্টিক",
    targetName: "আলফা ডায়াগনস্টিক সেন্টার",
    targetWebUrl: "http://127.0.0.1:3000/clinics/sample-diagnostic-1",
    ratingLabel: "৩ / ৫",
    areaKey: "sadar",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
  },
  {
    id: "DEMO-R04",
    title: "DEMO-R04 · রিভিউ",
    entityCategory: "blood-bank",
    entityType: "ব্লাড ব্যাংক",
    targetName: "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    targetWebUrl:
      "http://127.0.0.1:3000/blood-banks/thakurgaon-blood-bank-and-transfusion-center",
    ratingLabel: "৫ / ৫",
    areaKey: "sadar",
    status: "approved",
    statusLabel: "অনুমোদিত",
  },
] as const

export const ADMIN_REVIEW_DETAILS: Record<string, AdminReviewDetail> = {
  "DEMO-R01": {
    id: "DEMO-R01",
    title: "DEMO-R01 · ডাক্তার রিভিউ",
    notice:
      "অনুমোদন করলে এই রিভিউটি সরাসরি সংশ্লিষ্ট ডাক্তারের পাবলিক প্রোফাইল ও রেটিংয়ে যুক্ত হবে।",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
    ratingLabel: "৪ / ৫",
    entityType: "ডাক্তার",
    targetName: "ডা. চন্দন কুমার সেন",
    targetWebUrl: "http://127.0.0.1:3000/doctors/dr-chandan-kumar-sen",
    rawComment:
      "কাউন্টার এবং অপেক্ষার সময় সম্পর্কে আরও পরিষ্কার নির্দেশনা থাকলে সুবিধা হতো।",
    redactedText:
      "কাউন্টার এবং অপেক্ষার সময় সম্পর্কে আরও পরিষ্কার নির্দেশনা থাকলে সুবিধা হতো।",
    entityAndChamber:
      "ডা. চন্দন কুমার সেন · সেবা হাসপাতাল এন্ড ডায়াগনস্টিক সেন্টার",
  },
  "DEMO-R02": {
    id: "DEMO-R02",
    title: "DEMO-R02 · ক্লিনিক রিভিউ",
    notice:
      "অনুমোদন করলে এই রিভিউটি সরাসরি সংশ্লিষ্ট ক্লিনিকের পাবলিক প্রোফাইল ও রেটিংয়ে যুক্ত হবে।",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
    ratingLabel: "৩ / ৫",
    entityType: "ক্লিনিক ও ডায়াগনস্টিক",
    targetName: "আলফা ডায়াগনস্টিক সেন্টার",
    targetWebUrl: "http://127.0.0.1:3000/clinics/sample-diagnostic-1",
    rawComment:
      "রিপোর্ট ডেলিভারির সময় কিছুটা দেরি হয়েছে, তবে স্টাফদের আচরণ ভালো ছিল।",
    redactedText:
      "রিপোর্ট ডেলিভারির সময় কিছুটা দেরি হয়েছে, তবে স্টাফদের আচরণ ভালো ছিল।",
    entityAndChamber: "আলফা ডায়াগনস্টিক সেন্টার · ঠাকুরগাঁও সদর",
  },
  "DEMO-R04": {
    id: "DEMO-R04",
    title: "DEMO-R04 · ব্লাড ব্যাংক রিভিউ",
    notice:
      "অনুমোদিত রিভিউ — সংশ্লিষ্ট ব্লাড ব্যাংকের পাবলিক প্রোফাইলে প্রদর্শিত হচ্ছে।",
    status: "approved",
    statusLabel: "অনুমোদিত",
    ratingLabel: "৫ / ৫",
    entityType: "ব্লাড ব্যাংক",
    targetName: "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    targetWebUrl:
      "http://127.0.0.1:3000/blood-banks/thakurgaon-blood-bank-and-transfusion-center",
    rawComment: "প্রয়োজনের সময় দ্রুত তথ্য ও সহায়তা পাওয়া গেছে।",
    redactedText: "প্রয়োজনের সময় দ্রুত তথ্য ও সহায়তা পাওয়া গেছে।",
    entityAndChamber:
      "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার · ঠাকুরগাঁও সদর",
  },
}

export const ADMIN_PHARMACY_AMBULANCE_ROWS: readonly AdminDirectoryRow[] = [
  {
    id: "ph-sushri",
    name: "মেসার্স সুশ্রী মেডিকেল স্টোর (ফার্মেসি)",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "লাইসেন্স THA-000063",
    status: "needs-verification",
    statusLabel: "যাচাই প্রয়োজন",
    editHref: "/pharmacies-ambulances/ph-sushri",
  },
  {
    id: "amb-sadar",
    name: "ঠাকুরগাঁও সদর সরকারি অ্যাম্বুলেন্স সেবা",
    area: "ঠাকুরগাঁও সদর",
    areaKey: "sadar",
    codeOrMeta: "সরকারি জরুরি সেবা",
    status: "registry-matched",
    statusLabel: "রেজিস্ট্রি মিলিত",
    editHref: "/pharmacies-ambulances/amb-sadar",
  },
] as const

export const ADMIN_COMPLAINTS_LIST = [
  {
    id: "comp-1",
    title: "ব্লাড ব্যাংক সার্ভিস চার্জ সংক্রান্ত অভিযোগ",
    facilityType: "ব্লাড ব্যাংক",
    facilityName: "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    dateLabel: "১৬ ডিসেম্বর ২০২৬",
    summary: "সার্ভিস চার্জ সম্পর্কে আগে থেকে পরিষ্কার তথ্য জানানো হয়নি।",
    status: "private" as const,
    statusLabel: "ব্যক্তিগত পর্যালোচনা",
  },
  {
    id: "comp-2",
    title: "হাসপাতাল কাউন্টারে দীর্ঘ অপেক্ষা",
    facilityType: "হাসপাতাল",
    facilityName: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
    dateLabel: "১৪ ডিসেম্বর ২০২৬",
    summary: "টিকিট কাউন্টারে সিরিয়াল ব্যবস্থাপনা আরও স্পষ্ট হওয়া প্রয়োজন।",
    status: "pending" as const,
    statusLabel: "পর্যালোচনাধীন",
  },
] as const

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

export const ADMIN_VISIT_LOGIN_TREND = [
  { day: "শনি", visits: 185, logins: 24 },
  { day: "রবি", visits: 240, logins: 31 },
  { day: "সোম", visits: 215, logins: 28 },
  { day: "মঙ্গল", visits: 290, logins: 42 },
  { day: "বুধ", visits: 325, logins: 49 },
  { day: "বৃহ", visits: 310, logins: 46 },
  { day: "শুক্র", visits: 270, logins: 38 },
] as const

export const ADMIN_ENTITY_VERIFICATION_STATS = [
  { category: "ডাক্তার", verified: 1, pending: 2 },
  { category: "ক্লিনিক", verified: 0, pending: 3 },
  { category: "ব্লাড ব্যাংক", verified: 0, pending: 3 },
  { category: "ফার্মেসি", verified: 2, pending: 3 },
  { category: "অ্যাম্বুলেন্স", verified: 1, pending: 2 },
] as const

export type ManagedUserAccountStatus = "active" | "suspended" | "blocked"

export interface ManagedUserRecord {
  readonly id: string
  readonly name: string
  readonly email: string
  readonly group: "staff" | "citizen"
  readonly role: string
  readonly area: string
  readonly contributionsCount: number
  readonly accountStatus: ManagedUserAccountStatus
}

export const ADMIN_MANAGED_USERS: readonly ManagedUserRecord[] = [
  {
    id: "usr-1",
    name: "মো. রাকিব আলী",
    email: "rakib@arogdisha.org",
    group: "staff",
    role: "প্রধান অ্যাডমিন",
    area: "ঠাকুরগাঁও জেলা",
    contributionsCount: 24,
    accountStatus: "active",
  },
  {
    id: "usr-2",
    name: "তানভীর আহমেদ",
    email: "tanvir.verifier@arogdisha.org",
    group: "staff",
    role: "এলাকাভিত্তিক যাচাইকারী",
    area: "ঠাকুরগাঁও সদর",
    contributionsCount: 15,
    accountStatus: "active",
  },
  {
    id: "usr-3",
    name: "সাবিনা ইয়াসমিন",
    email: "sabina.user@example.com",
    group: "citizen",
    role: "বিশ্বস্ত তথ্যদাতা",
    area: "পীরগঞ্জ",
    contributionsCount: 9,
    accountStatus: "active",
  },
  {
    id: "usr-4",
    name: "কামরুল হাসান",
    email: "kamrul.demo@example.com",
    group: "citizen",
    role: "সাধারণ ব্যবহারকারী",
    area: "রাণীশংকৈল",
    contributionsCount: 2,
    accountStatus: "suspended",
  },
] as const
