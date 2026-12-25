export interface SeedSource {
  key: string
  name: string
  sourceType: "DGHS_REGISTRY" | "OFFICIAL_WEBSITE"
  sourceUrl: string
  notes: string | null
}

export const SEED_SOURCES: readonly SeedSource[] = [
  {
    key: "dghs-0",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/1681/profile?tab=detailed-information",
    notes: null,
  },
  {
    key: "dghs-1",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/2214/profile?tab=detailed-information",
    notes: null,
  },
  {
    key: "dghs-2",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/1672/profile?tab=detailed-information",
    notes: null,
  },
  {
    key: "dghs-3",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/1665/profile?tab=detailed-information",
    notes: null,
  },
  {
    key: "dghs-4",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/1667/profile?tab=detailed-information",
    notes: null,
  },
  {
    key: "in-healthy-life-5",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl: "https://inhealthylife.com/hospital-list-in-thakurgaon/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "netseba-6",
    name: "NetSeba ডিরেক্টরি",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl: "https://www.netseba.com/thakurgaon-hospitals/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "medighor-7",
    name: "MediGhor ডিরেক্টরি",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://medighor.com/bn/hospitals/grameen-eye-hospital-thakurgaon/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "dghs-8",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/38106/profile?tab=detailed-information",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "dghs-9",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/36649/profile?tab=detailed-information",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "dghs-10",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/35619/profile?tab=detailed-information",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "dghs-11",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/33028/profile?tab=detailed-information",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "dghs-12",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/36813/profile?tab=detailed-information",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "dghs-13",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/34693/profile?tab=detailed-information",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "charter",
    name: "সিটিজেন চার্টার, ২৫০ শয্যা জেনারেল হাসপাতাল",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://hospital.thakurgaon.gov.bd/pages/office-citizen-charters/citizen-charter-fbllii-6a3a45c257b46174930247e8",
    notes: null,
  },
  {
    key: "dghs-15",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/33049/profile?tab=detailed-information",
    notes: null,
  },
  {
    key: "dghs-16",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/38480/profile?tab=detailed-information",
    notes: null,
  },
  {
    key: "dghs-17",
    name: "DGHS ফ্যাসিলিটি রেজিস্ট্রি",
    sourceType: "DGHS_REGISTRY",
    sourceUrl:
      "https://hrm.dghs.gov.bd/public/facility-registry/facilities/38505/profile?tab=detailed-information",
    notes: null,
  },
  {
    key: "social-bangla-dgda-18",
    name: "Social Bangla ডিরেক্টরি (DGDA লাইসেন্স তালিকা)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl: "https://socialbangla.com/listing/mesars-habib-farmesee-d24ap",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "social-bangla-dgda-19",
    name: "Social Bangla ডিরেক্টরি (DGDA লাইসেন্স তালিকা)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl: "https://socialbangla.com/listing/mesars-hripur-farmesee-lwvix",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "social-bangla-dgda-20",
    name: "Social Bangla ডিরেক্টরি (DGDA লাইসেন্স তালিকা)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl: "https://socialbangla.com/listing/mesars-hamja-farmesee-jrcnz",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "social-bangla-dgda-21",
    name: "Social Bangla ডিরেক্টরি (DGDA লাইসেন্স তালিকা)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://socialbangla.com/listing/mesars-swrnlta-medikel-hl-joog2",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "social-bangla-dgda-22",
    name: "Social Bangla ডিরেক্টরি (DGDA লাইসেন্স তালিকা)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl: "https://socialbangla.com/listing/mesas-mtin-medikel-hl-qleum",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "in-healthy-life-23",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/central-diagnostic-centre-thakurgaon-doctor-list/",
    notes: "চেম্বারের সময় বদলাতে পারে। যাওয়ার আগে ফোনে জেনে নিন।",
  },
  {
    key: "in-healthy-life-24",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/seba-diagnostic-center-thakurgaon-doctor-list/",
    notes: "চেম্বারের সময় বদলাতে পারে। যাওয়ার আগে ফোনে জেনে নিন।",
  },
  {
    key: "in-healthy-life-25",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/new-popular-diagnostic-thakurgaon-doctor-list/",
    notes: "চেম্বারের সময় বদলাতে পারে। যাওয়ার আগে ফোনে জেনে নিন।",
  },
  {
    key: "officers",
    name: "কর্মকর্তা তালিকা, ২৫০ শয্যা জেনারেল হাসপাতাল",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl: "https://hospital.thakurgaon.gov.bd/pages/officers",
    notes: null,
  },
  {
    key: "national-portal",
    name: "বাংলাদেশ জাতীয় তথ্য বাতায়ন",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://bangladesh.gov.bd/pages/static-pages/69a55ba386514399668e4e89",
    notes: null,
  },
  {
    key: "health-helpline",
    name: "স্বাস্থ্য বাতায়ন, DGHS",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl: "https://16263.dghs.gov.bd",
    notes: null,
  },
  {
    key: "fire-service",
    name: "ফায়ার সার্ভিস ও সিভিল ডিফেন্স, ঠাকুরগাঁও",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://fireservice.thakurgaon.gov.bd/pages/static-pages/69771cdfc4774958d7c071d8",
    notes: null,
  },
  {
    key: "police",
    name: "ঠাকুরগাঁও জেলা পুলিশ",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://police.thakurgaon.gov.bd/pages/static-pages/69773945c4774958d7c10778",
    notes: null,
  },
  {
    key: "civil-surgeon",
    name: "সিভিল সার্জন কার্যালয়, ঠাকুরগাঁও",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://cs.thakurgaon.gov.bd/pages/static-pages/যোগাযোগ-74996e-69773930c4774958d7c0fd5d",
    notes: null,
  },
  {
    key: "court-directory",
    name: "ঠাকুরগাঁও জেলা জজ আদালতের সরকারি দপ্তর তালিকা",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://thakurgaon.judiciary.gov.bd/bn/menu/page/government-organisations",
    notes: "নম্বরে ফোন করে নিশ্চিত হয়ে নিন।",
  },
  {
    key: "district-portal",
    name: "ঠাকুরগাঁও জেলা তথ্য বাতায়ন",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://thakurgaon.gov.bd/pages/static-pages/6977241fc4774958d7c0991d",
    notes: "নম্বরে ফোন করে নিশ্চিত হয়ে নিন।",
  },
  {
    key: "national-user-fees",
    name: "সরকারি হাসপাতালের ফি তালিকা, স্বাস্থ্য মন্ত্রণালয় (২০১০)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://hospitaldghs.gov.bd/wp-content/uploads/2019/11/Hospital_User_Fees.pdf",
    notes:
      "সারা দেশের সরকারি হার। ঠাকুরগাঁওয়ের হাসপাতালে এখন এই হার চালু আছে কি না, কাউন্টারে দেখে নিশ্চিত করতে হবে।",
  },
  {
    key: "clinic-page-comfort",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/comfort-diagnostic-centre-thakurgaon-doctor-list/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "clinic-page-healthcare",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/healthcare-diagnostic-center-thakurgaon-doctor-list/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "clinic-page-golden",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/golden-diagnostic-center-thakurgaon-doctor-list/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "clinic-page-green",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/green-diagnostic-center-thakurgaon-doctor-list/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "clinic-page-new-rahman",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/new-rahman-hospital-and-diagnostic-lab-thakurgaon/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "clinic-page-update",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/update-diagnostic-center-thakurgaon-doctor-list/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "clinic-page-physiotherapy",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/thakurgaon-physiotherapy-and-rehabilitation-center-doctor-list/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "clinic-page-zamzam",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/zamzam-physiotherapy-thakurgaon-doctor-list/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
  {
    key: "clinic-page-neuron",
    name: "In Healthy Life ডিরেক্টরি (ডিসেম্বর ২০২৫)",
    sourceType: "OFFICIAL_WEBSITE",
    sourceUrl:
      "https://inhealthylife.com/neuron-hospital-thakurgaon-doctor-list/",
    notes: "প্রকাশিত তালিকা থেকে নেওয়া। সরাসরি যাচাই বাকি।",
  },
]
