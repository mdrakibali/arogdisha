export const contributionFieldLabels = {
  fullName: "ডাক্তারের পূর্ণ নাম",
  degrees: "ডিগ্রি ও যোগ্যতা",
  bmdcRegistration: "বিএমডিসি নিবন্ধন নম্বর",
  workplace: "কর্মস্থল",
  specialtyIds: "বিশেষত্ব",
  name: "নাম",
  upazilaSlug: "উপজেলা",
  address: "ঠিকানা",
  googleMapsUrl: "Google Maps লিংক",
  phonePrimary: "প্রধান ফোন",
  phoneSecondary: "বিকল্প ফোন",
  email: "ইমেইল",
  overview: "পরিচিতি",
  openingHours: "খোলার সময়",
  dghsCode: "ডিজিএইচএস কোড",
  licenseNo: "লাইসেন্স নম্বর",
  vehicleType: "গাড়ির ধরন",
  coverageArea: "সেবার এলাকা",
  publishedFareBdt: "প্রকাশিত ভাড়া (৳)",
  visitFeeBdt: "ভিজিট ফি (৳)",
  serviceFeeBdt: "সেবার ফি (৳)",
  feeBdt: "প্রকাশিত ফি (৳)",
  priceBdt: "প্রকাশিত মূল্য (৳)",
  serialPhone: "সিরিয়াল ফোন",
  chamberName: "চেম্বারের নাম",
  title: "নাম",
  phone: "ফোন",
  slots: "সাপ্তাহিক সময়সূচি",
} as const

const facilityFields = [
  "name",
  "upazilaSlug",
  "address",
  "phonePrimary",
  "phoneSecondary",
  "email",
  "openingHours",
  "licenseNo",
  "dghsCode",
  "overview",
  "googleMapsUrl",
] as const

export const newContributionFields = {
  doctor: [
    "fullName",
    "degrees",
    "specialtyIds",
    "bmdcRegistration",
    "workplace",
  ],
  clinic: facilityFields,
  blood_bank: facilityFields,
  pharmacy: facilityFields,
  ambulance: [
    "name",
    "upazilaSlug",
    "address",
    "phonePrimary",
    "phoneSecondary",
    "vehicleType",
    "coverageArea",
    "publishedFareBdt",
  ],
} as const

export const correctionFields = {
  doctor: ["fullName", "degrees", "bmdcRegistration", "workplace"],
  clinic_diagnostic: facilityFields.filter((field) => field !== "upazilaSlug"),
  hospital: facilityFields.filter((field) => field !== "upazilaSlug"),
  blood_bank: facilityFields.filter((field) => field !== "upazilaSlug"),
  pharmacy: facilityFields.filter((field) => field !== "upazilaSlug"),
  ambulance: newContributionFields.ambulance.filter(
    (field) => field !== "upazilaSlug",
  ),
  doctor_chamber: ["chamberName", "serialPhone", "address", "visitFeeBdt"],
  test_price: ["priceBdt"],
  hospital_fee: ["feeBdt"],
  blood_bank_service: ["serviceFeeBdt"],
  emergency_contact: ["title", "phone"],
} as const

export type ContributionField = keyof typeof contributionFieldLabels
export type NewContributionCategory = keyof typeof newContributionFields
