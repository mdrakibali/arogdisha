import type { ContributionField } from "@/constants/contribution-fields.constant"

export type GuidedField = Exclude<ContributionField, "slots">

/** A published record cannot exist without these. */
export const REQUIRED_FIELDS: ReadonlySet<GuidedField> = new Set([
  "fullName",
  "degrees",
  "specialtyIds",
  "name",
  "upazilaSlug",
  "chamberName",
  "title",
  "phone",
])

/** What to type in each field, and what to do when the text is not accepted. */
export const FIELD_GUIDE: Record<
  GuidedField,
  { placeholder: string; error: string }
> = {
  fullName: {
    placeholder: "ডা. সহ পুরো নাম লিখুন",
    error: "ডাক্তারের পুরো নাম লিখুন।",
  },
  degrees: {
    placeholder: "যেমন: এমবিবিএস, এফসিপিএস (মেডিসিন)",
    error: "ডাক্তারের ডিগ্রি লিখুন, যেমন এমবিবিএস।",
  },
  bmdcRegistration: {
    placeholder: "যেমন: A-১২৩৪৫",
    error: "রেজিস্ট্রেশন নম্বরটি ৬০ অক্ষরের মধ্যে লিখুন।",
  },
  workplace: {
    placeholder: "যেমন: উপজেলা স্বাস্থ্য কমপ্লেক্স, পীরগঞ্জ",
    error: "কর্মস্থলের নাম ২০০ অক্ষরের মধ্যে লিখুন।",
  },
  specialtyIds: {
    placeholder: "বিশেষজ্ঞ বিভাগ বাছুন",
    error: "তালিকা থেকে বিশেষজ্ঞ বিভাগ বাছুন।",
  },
  name: {
    placeholder: "যেমন: সাইনবোর্ডে যে নাম লেখা আছে",
    error: "নাম লিখুন, অন্তত ২ অক্ষরের।",
  },
  upazilaSlug: {
    placeholder: "উপজেলা বাছুন",
    error: "তালিকা থেকে উপজেলা বাছুন।",
  },
  address: {
    placeholder: "যেমন: বাসস্ট্যান্ডের পাশে, পীরগঞ্জ",
    error: "ঠিকানা ২৫০ অক্ষরের মধ্যে লিখুন। ম্যাপের লিংক দিলে ঠিকানাও লাগবে।",
  },
  googleMapsUrl: {
    placeholder: "যেমন: https://maps.app.goo.gl/...",
    error: "Google Maps থেকে কপি করা লিংক দিন। না থাকলে খালি রাখুন।",
  },
  phonePrimary: {
    placeholder: "যেমন: ০১৭১২-৩৪৫৬৭৮",
    error: "একটি ফোন নম্বর লিখুন, যেমন ০১৭১২-৩৪৫৬৭৮।",
  },
  phoneSecondary: {
    placeholder: "যেমন: ০১৮১২-৩৪৫৬৭৮",
    error: "একটি ফোন নম্বর লিখুন, যেমন ০১৮১২-৩৪৫৬৭৮।",
  },
  email: {
    placeholder: "যেমন: info@example.com",
    error: "পুরো ইমেইল লিখুন, যেমন info@example.com। না থাকলে খালি রাখুন।",
  },
  overview: {
    placeholder: "যেমন: কী কী সেবা আছে, জরুরি বিভাগ আছে কি না",
    error: "পরিচিতি ১০০০ অক্ষরের মধ্যে লিখুন।",
  },
  openingHours: {
    placeholder: "যেমন: সকাল ৯টা থেকে রাত ৯টা",
    error: "খোলার সময় ২০০ অক্ষরের মধ্যে লিখুন।",
  },
  dghsCode: {
    placeholder: "যেমন: ১০০০১২৩৪",
    error: "কোডটি ৬০ অক্ষরের মধ্যে লিখুন।",
  },
  licenseNo: {
    placeholder: "যেমন: HSM১২৩৪৫",
    error: "লাইসেন্স নম্বর ৮০ অক্ষরের মধ্যে লিখুন।",
  },
  vehicleType: {
    placeholder: "যেমন: এসি মাইক্রোবাস",
    error: "গাড়ির ধরন ৮০ অক্ষরের মধ্যে লিখুন।",
  },
  coverageArea: {
    placeholder: "যেমন: ঠাকুরগাঁও থেকে রংপুর ও ঢাকা",
    error: "সেবার এলাকা ১৬০ অক্ষরের মধ্যে লিখুন।",
  },
  publishedFareBdt: {
    placeholder: "যেমন: ২৫০০",
    error: "শুধু টাকার অঙ্ক লিখুন, যেমন ২৫০০। না জানলে খালি রাখুন।",
  },
  visitFeeBdt: {
    placeholder: "যেমন: ৫০০",
    error: "শুধু টাকার অঙ্ক লিখুন, যেমন ৫০০। না জানলে খালি রাখুন।",
  },
  serviceFeeBdt: {
    placeholder: "যেমন: ৩০০",
    error: "শুধু টাকার অঙ্ক লিখুন, যেমন ৩০০। না জানলে খালি রাখুন।",
  },
  feeBdt: {
    placeholder: "যেমন: ১০",
    error: "শুধু টাকার অঙ্ক লিখুন, যেমন ১০। না জানলে খালি রাখুন।",
  },
  priceBdt: {
    placeholder: "যেমন: ৪০০",
    error: "শুধু টাকার অঙ্ক লিখুন, যেমন ৪০০। না জানলে খালি রাখুন।",
  },
  serialPhone: {
    placeholder: "যেমন: ০১৭১২-৩৪৫৬৭৮",
    error: "সিরিয়ালের ফোন নম্বর লিখুন, যেমন ০১৭১২-৩৪৫৬৭৮।",
  },
  chamberName: {
    placeholder: "যেমন: সাইনবোর্ডে যে নাম লেখা আছে",
    error: "চেম্বারের নাম লিখুন, অন্তত ২ অক্ষরের।",
  },
  title: {
    placeholder: "যেমন: ফায়ার সার্ভিস, পীরগঞ্জ",
    error: "নাম লিখুন, অন্তত ২ অক্ষরের।",
  },
  phone: {
    placeholder: "যেমন: ৯৯৯",
    error: "ফোন নম্বর লিখুন, যেমন ৯৯৯।",
  },
}
