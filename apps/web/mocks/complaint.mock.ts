import type {
  ComplaintFacilityType,
  ComplaintSelectOption,
  PublicComplaintItem,
} from "@/types/complaint.type"
import type { FilterOption } from "@/types/filter.type"

export const COMPLAINT_FACILITY_FILTERS: readonly FilterOption[] = [
  { id: "hospital", label: "২৫০ শয্যা হাসপাতাল" },
  { id: "clinic", label: "ক্লিনিক ও ডায়াগনস্টিক" },
  { id: "blood-bank", label: "ব্লাড ব্যাংক" },
  { id: "pharmacy", label: "ফার্মেসি" },
  { id: "ambulance", label: "অ্যাম্বুলেন্স" },
] as const

export const COMPLAINT_TOPIC_FILTERS: readonly FilterOption[] = [
  { id: "broker-harassment", label: "দালাল ও হয়রানি" },
  { id: "overcharging", label: "অতিরিক্ত ফি" },
  { id: "waiting-time", label: "অপেক্ষার সময়" },
  { id: "service-behavior", label: "সেবা ও আচরণ" },
] as const

export const COMPLAINT_SORT_OPTIONS: readonly ComplaintSelectOption[] = [
  { value: "latest", label: "সর্বশেষ" },
  { value: "oldest", label: "পুরোনো" },
] as const

export const COMPLAINT_FACILITY_TYPE_OPTIONS: readonly ComplaintSelectOption[] =
  [
    { value: "hospital", label: "হাসপাতাল" },
    { value: "clinic", label: "ক্লিনিক ও ডায়াগনস্টিক" },
    { value: "blood-bank", label: "ব্লাড ব্যাংক" },
    { value: "pharmacy", label: "ফার্মেসি" },
    { value: "ambulance", label: "অ্যাম্বুলেন্স" },
    { value: "other", label: "অন্যান্য" },
  ] as const

export const COMPLAINT_TOPIC_OPTIONS: readonly ComplaintSelectOption[] = [
  { value: "broker-harassment", label: "দালাল ও হয়রানি" },
  { value: "overcharging", label: "অতিরিক্ত ফি" },
  { value: "waiting-time", label: "অপেক্ষার সময়" },
  { value: "service-behavior", label: "সেবা ও আচরণ" },
  { value: "data-mismatch", label: "তথ্যগত অসঙ্গতি" },
  { value: "other", label: "অন্যান্য" },
] as const

export const COMPLAINT_FACILITIES_BY_TYPE: Record<
  ComplaintFacilityType,
  readonly ComplaintSelectOption[]
> = {
  hospital: [
    {
      value: "thakurgaon-250-bed",
      label: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
    },
    { value: "pirganj-uhc", label: "পীরগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স" },
    { value: "custom", label: "তালিকায় নেই (নিজে লিখুন)" },
  ],
  clinic: [
    { value: "alpha-diagnostic", label: "আলফা ডায়াগনস্টিক সেন্টার" },
    { value: "new-desh-diagnostic", label: "নিউ দেশ ডায়াগনস্টিক সেন্টার" },
    { value: "seven-day-diagnostic", label: "সেভেন ডে ডায়াগনস্টিক সেন্টার" },
    { value: "custom", label: "তালিকায় নেই (নিজে লিখুন)" },
  ],
  "blood-bank": [
    {
      value: "thakurgaon-blood-bank",
      label: "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    },
    {
      value: "sondhani-blood-bank",
      label: "সন্ধানী ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    },
    { value: "bandhan-blood-bank", label: "বন্ধন ব্লাড ব্যাংক ও সঞ্চালন কেন্দ্র" },
    { value: "custom", label: "তালিকায় নেই (নিজে লিখুন)" },
  ],
  pharmacy: [
    { value: "model-pharmacy-demo", label: "মডেল ফার্মেসি (ডেমো)" },
    { value: "custom", label: "তালিকায় নেই (নিজে লিখুন)" },
  ],
  ambulance: [
    {
      value: "hospital-ambulance",
      label: "২৫০ শয্যা জেনারেল হাসপাতাল অ্যাম্বুলেন্স",
    },
    { value: "national-999", label: "জাতীয় জরুরি সেবা ৯৯৯" },
    { value: "custom", label: "তালিকায় নেই (নিজে লিখুন)" },
  ],
  other: [{ value: "custom", label: "নিজে লিখুন" }],
}

export const PUBLIC_COMPLAINT_ITEMS: readonly PublicComplaintItem[] = [
  {
    id: "comp-1",
    topicType: "broker-harassment",
    topicLabel: "দালাল ও হয়রানি",
    facilityType: "hospital",
    facilityLabel: "হাসপাতাল — কাল্পনিক অভিজ্ঞতা",
    facilityName: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
    facilityHref: "/hospitals",
    imageSrc: "/images/home/hospital-highlight.png",
    imageAlt: "হাসপাতালের প্রতীকী ছবি",
    summary:
      "টিকিট সংগ্রহের সময় একজন অপরিচিত ব্যক্তি টাকা দিয়ে দ্রুত সেবা পাইয়ে দেওয়ার কথা বলেছিলেন। আমি তথ্যকেন্দ্রে গিয়ে নির্দেশনা নিই।",
    fullDescription:
      "টিকিট সংগ্রহের সময় একজন অপরিচিত ব্যক্তি অতিরিক্ত টাকার বিনিময়ে দ্রুত ডাক্তার দেখিয়ে দেওয়ার প্রস্তাব দিয়েছিলেন। আমি প্রতারিত না হয়ে সরাসরি হাসপাতালের তথ্যকেন্দ্র ও নির্ধারিত কাউন্টার থেকে টিকিট সংগ্রহ করি।",
    moderationNote:
      "প্রদর্শনী নমুনা — এটি কোনো প্রমাণিত ঘটনা নয়; সচেতনতার উদ্দেশ্যে প্রকাশিত।",
    dateLabel: "২ দিন আগে",
    orderIndex: 1,
  },
  {
    id: "comp-2",
    topicType: "overcharging",
    topicLabel: "অতিরিক্ত ফি",
    facilityType: "clinic",
    facilityLabel: "ক্লিনিক — কাল্পনিক অভিজ্ঞতা",
    facilityName: "নমুনা ডায়াগনস্টিক সেন্টার",
    facilityHref: "/clinics",
    imageSrc: "/images/home/diagnostic-alpha.png",
    imageAlt: "ডায়াগনস্টিক সেবার প্রতীকী ছবি",
    summary:
      "প্রকাশিত মূল্য ও কাউন্টারে জানানো মূল্যের পার্থক্য সম্পর্কে জানতে চেয়েছিলাম।",
    fullDescription:
      "নির্ধারিত পরীক্ষার মূল্যতালিকায় উল্লেখিত ফি এবং কাউন্টারে জানানো ফির মধ্যে পার্থক্য থাকায় রসিদ ও পরীক্ষার পদ্ধতি সম্পর্কে বিস্তারিত জানতে চাওয়া হয়েছিল।",
    moderationNote:
      "প্রদর্শনী নমুনা — প্রকাশিত অভিযোগ স্বাধীনভাবে প্রমাণিত ঘটনা নয়।",
    dateLabel: "৩ দিন আগে",
    orderIndex: 2,
  },
  {
    id: "comp-3",
    topicType: "service-behavior",
    topicLabel: "সেবা ও আচরণ",
    facilityType: "blood-bank",
    facilityLabel: "ব্লাড ব্যাংক — কাল্পনিক অভিজ্ঞতা",
    facilityName: "নমুনা রক্ত পরিসঞ্চালন কেন্দ্র",
    facilityHref: "/blood-banks",
    imageSrc: "/images/blood-banks/blood-lab-feature.png",
    imageAlt: "রক্ত পরিসঞ্চালন কেন্দ্রের প্রতীকী ছবি",
    summary:
      "যোগাযোগ করার পর প্রয়োজনীয় কাগজপত্র সম্পর্কে পরিষ্কার নির্দেশনা পেয়েছি।",
    fullDescription:
      "জরুরি রক্তের প্রয়োজনে যোগাযোগ করার পর রিকুইজিশন ফর্ম, রক্তের গ্রুপ ও ক্রস ম্যাচিং প্রক্রিয়া সম্পর্কে স্পষ্ট ও সহযোগিতাপূর্ণ নির্দেশনা পাওয়া গেছে।",
    moderationNote:
      "প্রদর্শনী নমুনা — অভিযোগকারীর পরিচয় জনসম্মুখে প্রকাশ করা হয় না।",
    dateLabel: "৫ দিন আগে",
    orderIndex: 3,
  },
] as const

export function findComplaintById(
  id: string,
): PublicComplaintItem | undefined {
  return PUBLIC_COMPLAINT_ITEMS.find((item) => item.id === id)
}

