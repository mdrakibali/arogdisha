import type {
  ComplaintFacilityType,
  ComplaintSelectOption,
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
