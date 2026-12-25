/**
 * The 250-bed hospital, transcribed from its citizen charter (published
 * 22 June 2026) and checked against the scanned page on 25 December 2026.
 * Floors and room numbers are absent because no public source states them.
 */
export const MAIN_HOSPITAL_SLUG = "thakurgaon-250-bed-general-hospital"
export const CHARTER_CHECKED_AT = "2026-12-25T00:00:00.000Z"

const OUTDOOR_HOURS = "সকাল ৮:০০ – দুপুর ২:৩০"
const ALWAYS_OPEN = "সব সময়"
const OUTDOOR_COUNTER = "টিকিট কাউন্টার"
const ANY_COUNTER = "টিকিট কাউন্টার বা জরুরি বিভাগ"

export const MAIN_HOSPITAL_DEPARTMENTS = [
  { name: "জরুরি বিভাগ", opdHours: ALWAYS_OPEN },
  { name: "বহির্বিভাগ (আউটডোর)", opdHours: OUTDOOR_HOURS },
  { name: "গাইনি ও প্রসূতি বিভাগ", opdHours: ALWAYS_OPEN },
  { name: "অন্তঃবিভাগ (ভর্তি রোগী)", opdHours: ALWAYS_OPEN },
  { name: "প্যাথলজি শাখা", opdHours: null },
  { name: "ইপিআই (টিকা) কেন্দ্র", opdHours: OUTDOOR_HOURS },
  { name: "ডটস কর্নার (যক্ষ্মা ও কুষ্ঠ)", opdHours: OUTDOOR_HOURS },
  { name: "শিশু রোগ সেবা (আইএমসিআই)", opdHours: OUTDOOR_HOURS },
  { name: "ওআরটি কর্নার (ডায়রিয়া)", opdHours: OUTDOOR_HOURS },
  { name: "পুষ্টি কর্নার", opdHours: OUTDOOR_HOURS },
  { name: "এনসিডি কর্নার (ডায়াবেটিস ও রক্তচাপ)", opdHours: OUTDOOR_HOURS },
  { name: "ভায়া কর্নার (জরায়ুমুখ পরীক্ষা)", opdHours: OUTDOOR_HOURS },
  { name: "কিশোর-কিশোরী কর্নার", opdHours: OUTDOOR_HOURS },
  { name: "ওসিসি (নারী ও শিশু নির্যাতন)", opdHours: ALWAYS_OPEN },
  { name: "টেলিমেডিসিন", opdHours: OUTDOOR_HOURS },
  { name: "সমাজসেবা কার্যালয়", opdHours: OUTDOOR_HOURS },
] as const

export const MAIN_HOSPITAL_SERVICES = [
  { key: "emergency", label: "জরুরি স্বাস্থ্যসেবা" },
  { key: "outdoor", label: "বহির্বিভাগে চিকিৎসা" },
  { key: "indoor", label: "ভর্তি রোগীর চিকিৎসা" },
  { key: "anc-pnc", label: "গর্ভকালীন ও প্রসব-পরবর্তী সেবা" },
  { key: "emergency-obstetric", label: "প্রসূতি মায়ের জরুরি সেবা" },
  { key: "epi", label: "টিকাদান (ইপিআই)" },
  { key: "pathology", label: "প্যাথলজি পরীক্ষা" },
  { key: "blood-transfusion", label: "নিরাপদ রক্ত পরিসঞ্চালন" },
  { key: "ambulance", label: "অ্যাম্বুলেন্স" },
  { key: "telemedicine", label: "টেলিমেডিসিন" },
  { key: "isolation", label: "ডেঙ্গু, কোভিড ও ইনফ্লুয়েঞ্জা আইসোলেশন" },
] as const

/** Amounts printed in the charter. "ফ্রি" is stored as 0, as printed. */
export const MAIN_HOSPITAL_FEES = [
  { name: "বহির্বিভাগ টিকিট", fee: "5.00", counter: ANY_COUNTER },
  { name: "জরুরি বিভাগ (ভর্তি ছাড়া)", fee: "5.00", counter: ANY_COUNTER },
  { name: "জরুরি বিভাগ (ভর্তিসহ)", fee: "15.00", counter: ANY_COUNTER },
  { name: "গর্ভবতী ও প্রসূতি সেবা", fee: "5.00", counter: ANY_COUNTER },
  { name: "এনসিডি কর্নার", fee: "5.00", counter: OUTDOOR_COUNTER },
  { name: "পুষ্টি কর্নার", fee: "5.00", counter: OUTDOOR_COUNTER },
  { name: "টিকাদান (ইপিআই)", fee: "0.00", counter: "ইপিআই সেন্টার" },
  { name: "টেলিমেডিসিন", fee: "0.00", counter: null },
] as const

export const MAIN_HOSPITAL_STEPS = [
  {
    title: "টিকিট নিন",
    description:
      "টিকিট কাউন্টার বা জরুরি বিভাগ থেকে টিকিট নিন। বহির্বিভাগের টিকিট ৫ টাকা।",
  },
  {
    title: "ডাক্তার দেখান",
    description:
      "টিকিট নিয়ে বহির্বিভাগে যান। সকাল ৮:০০ থেকে দুপুর ২:৩০ পর্যন্ত রোগী দেখা হয়।",
  },
  {
    title: "পরীক্ষা থাকলে প্যাথলজি শাখায় যান",
    description:
      "ডাক্তারের লেখা পরামর্শপত্র সঙ্গে রাখুন। ফি সরকার নির্ধারিত, রসিদ চেয়ে নিন।",
  },
  {
    title: "ভর্তি লাগলে জরুরি বিভাগে যান",
    description: "ভর্তিসহ জরুরি বিভাগের ফি ১৫ টাকা। জরুরি বিভাগ সব সময় খোলা।",
  },
] as const

/**
 * National government rates. They stay PENDING, so the public site hides the
 * amount until an admin confirms the rate at the hospital counter.
 */
export const GOVERNMENT_TEST_RATES = [
  { testSlug: "cbc", price: "150.00" },
  { testSlug: "ecg", price: "80.00" },
  { testSlug: "rbs", price: "60.00" },
  { testSlug: "lipid-profile", price: "300.00" },
  { testSlug: "serum-creatinine", price: "50.00" },
  { testSlug: "chest-xray", price: "200.00" },
  { testSlug: "usg-whole-abdomen", price: "220.00" },
  { testSlug: "urine-re", price: "20.00" },
  { testSlug: "hbsag", price: "150.00" },
] as const
