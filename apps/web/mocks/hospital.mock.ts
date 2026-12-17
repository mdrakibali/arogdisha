import type { HospitalProfileData } from "@/types/hospital.type"

export const THAKURGAON_HOSPITAL_PROFILE: HospitalProfileData = {
  badge: "সরকারি হাসপাতাল",
  name: "ঠাকুরগাঁও ২৫০ শয্যাবিশিষ্ট জেনারেল হাসপাতাল",
  location: "ঠাকুরগাঁও সদর, ঠাকুরগাঁও · রংপুর বিভাগ",
  provenanceLabel: "প্রতিষ্ঠানের পরিচয়: DGHS Facility Registry",
  imageSrc: "/images/hospitals/care-scene.png",
  imageAlt: "স্বাস্থ্যসেবা বিষয়ক প্রতীকী ছবি (হাসপাতালের প্রকৃত ভবন নয়)",
  imageCaption: "স্বাস্থ্যসেবা বিষয়ক ছবি",
  freshnessTitle: "তথ্য যাচাই চলমান",
  freshnessBody:
    "পরিচয় ও শয্যা সংখ্যা সরকারি রেজিস্ট্রি থেকে; বিভাগ, সময়সূচি, ফি ও ভবনের তথ্য মাঠপর্যায়ে যাচাই করা হয়নি।",
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=26.024085%2C88.459747",
  guideHref: "/hospital-guide",
  overviewDescription:
    "ঠাকুরগাঁও জেলার সরকারি জেলা/জেনারেল হাসপাতাল। এখানে হাসপাতালের প্রকাশিত তথ্য, বিভাগ, যোগাযোগ এবং রোগীদের জন্য প্রয়োজনীয় নির্দেশনা এক জায়গায় পাওয়ার ব্যবস্থা থাকবে।",
  registryEmail: "thakurgaon@hospi.dghs.gov.bd",
  regulatoryBody: "স্বাস্থ্য অধিদপ্তর (DGHS)",
  registrySourceFooter: "উৎস: DGHS Facility Registry • প্রতিষ্ঠান ID 1681",
  emergencyNumberLabel: "জাতীয় জরুরি সেবা: ৯৯৯",
  sourceRegistryName:
    "DGHS Facility Registry — Facility ID 1681 / Code 10001687",
  sourceRegistryUrl:
    "https://hris.mohfw.gov.bd/public/facility-registry/facilities/1681/profile",
  sourceDisclosureNote:
    "রেজিস্ট্রি তথ্য ১৬ ডিসেম্বর ২০২৬ দেখা হয়েছে। মাঠপর্যায়ের যাচাই সম্পন্ন নয়। আরোগদিশা হাসপাতালের অফিসিয়াল ওয়েবসাইট নয়।",
  registryFacts: [
    { id: "beds", label: "অনুমোদিত শয্যা", value: "২৫০" },
    { id: "code", label: "প্রতিষ্ঠান কোড", value: "10001687" },
    { id: "type", label: "ধরন", value: "জেলা হাসপাতাল" },
  ],
  sectionNavItems: [
    { id: "overview", label: "পরিচিতি", href: "#overview" },
    { id: "fees", label: "টিকিট ও ফি", href: "#fees" },
    { id: "visitor-guide", label: "ভিজিটর গাইড", href: "#visitor-guide" },
    { id: "contacts", label: "যোগাযোগ", href: "#contacts" },
    { id: "feedback", label: "অভিযোগ ও অভিজ্ঞতা", href: "#feedback" },
  ],
  quickHelpItems: [
    { id: "opd-schedule", label: "বহির্বিভাগের সময়সূচি", href: "#fees" },
    { id: "ticket-counter", label: "টিকিট ও কাউন্টারের অবস্থান", href: "#fees" },
    { id: "published-test-fee", label: "পরীক্ষার প্রকাশিত ফি", href: "#fees" },
    {
      id: "building-directions",
      label: "ভবন ও বিভাগের নির্দেশনা",
      href: "#visitor-guide",
    },
  ],
  feeRows: [
    {
      id: "opd-ticket",
      service: "বহির্বিভাগের টিকিট",
      publishedFee: "তথ্য নেই",
      counterLocation: "যাচাই বাকি",
      status: "অপেক্ষমাণ",
    },
    {
      id: "diagnostics",
      service: "পরীক্ষা ও ডায়াগনস্টিক",
      publishedFee: "তথ্য নেই",
      counterLocation: "যাচাই বাকি",
      status: "অপেক্ষমাণ",
    },
    {
      id: "admission-fee",
      service: "ভর্তি সংক্রান্ত ফি",
      publishedFee: "তথ্য নেই",
      counterLocation: "যাচাই বাকি",
      status: "অপেক্ষমাণ",
    },
  ],
  visitorSteps: [
    {
      stepNumber: "০১",
      title: "টিকিট ও নিবন্ধন",
      description: "তথ্যকেন্দ্রে টিকিট ও নিবন্ধনের পদ্ধতি জেনে নিন।",
    },
    {
      stepNumber: "০২",
      title: "বিভাগ ও কাউন্টার খোঁজা",
      description: "কর্তব্যরত কর্মীর কাছে সংশ্লিষ্ট বিভাগের অবস্থান জেনে নিন।",
    },
    {
      stepNumber: "০৩",
      title: "পরীক্ষার তথ্য ও রিপোর্ট সংগ্রহ",
      description: "পরীক্ষার আগে ফি ও রিপোর্ট সংগ্রহের পদ্ধতি নিশ্চিত করুন।",
    },
    {
      stepNumber: "০৪",
      title: "সহায়তা ও অভিযোগের নির্দেশনা",
      description: "প্রয়োজনে দায়িত্বপ্রাপ্ত কর্মীর সহায়তা নিন।",
    },
  ],
  buildingFields: [
    { id: "entrance", label: "ভবন / প্রবেশপথ", value: "যাচাই বাকি" },
    { id: "department-floor", label: "বিভাগের ফ্লোর", value: "যাচাই বাকি" },
    { id: "ticket-counter", label: "টিকিট কাউন্টার", value: "যাচাই বাকি" },
    {
      id: "lab-report-counter",
      label: "পরীক্ষা ও রিপোর্ট কাউন্টার",
      value: "যাচাই বাকি",
    },
  ],
  contactFields: [
    {
      id: "address",
      label: "ঠিকানা",
      value: "সরকারপাড়া, ঠাকুরগাঁও সদর",
    },
    {
      id: "email",
      label: "প্রকাশিত ইমেইল",
      value: "thakurgaon@hospi.dghs.gov.bd",
      href: "mailto:thakurgaon@hospi.dghs.gov.bd",
    },
    {
      id: "phone",
      label: "হাসপাতালের ফোন",
      value: "01701248245",
      href: "tel:01701248245",
    },
    {
      id: "emergency-dept",
      label: "জরুরি বিভাগ",
      value: "যোগাযোগ যাচাই বাকি",
    },
  ],
  experienceTopics: [
    {
      id: "harassment",
      title: "দালাল ও হয়রানি",
      description: "সেবা নেওয়ার পথে অনাকাঙ্ক্ষিত অভিজ্ঞতা",
      href: "/experiences?topic=harassment",
    },
    {
      id: "fees",
      title: "ফি ও অপেক্ষা",
      description: "মূল্য ও সময়ের স্বচ্ছতা",
      href: "/experiences?topic=fees",
    },
    {
      id: "behavior",
      title: "সেবা ও আচরণ",
      description: "ভালো ও খারাপ অভিজ্ঞতা",
      href: "/experiences?topic=behavior",
    },
  ],
}
