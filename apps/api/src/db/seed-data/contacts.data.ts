export interface SeedEmergencyContact {
  title: string
  phone: string
  category: string
  upazilaSlug: string | null
  is247: boolean
  sourceKey: string
}

export interface SeedAmbulance {
  slug: string
  name: string
  upazilaSlug: string
  phonePrimary: string
  sourceKey: string
}

export const SEED_EMERGENCY_CONTACTS: readonly SeedEmergencyContact[] = [
  {
    title: "জাতীয় জরুরি সেবা",
    phone: "999",
    category: "national_emergency",
    upazilaSlug: null,
    is247: true,
    sourceKey: "national-portal",
  },
  {
    title: "সরকারি তথ্য ও সেবা",
    phone: "333",
    category: "national_helpline",
    upazilaSlug: null,
    is247: true,
    sourceKey: "national-portal",
  },
  {
    title: "স্বাস্থ্য বাতায়ন",
    phone: "16263",
    category: "national_helpline",
    upazilaSlug: null,
    is247: true,
    sourceKey: "health-helpline",
  },
  {
    title: "ফায়ার সার্ভিস হটলাইন",
    phone: "102",
    category: "fire_service",
    upazilaSlug: null,
    is247: true,
    sourceKey: "national-portal",
  },
  {
    title: "ঠাকুরগাঁও ফায়ার স্টেশন",
    phone: "01730009131",
    category: "fire_service",
    upazilaSlug: "sadar",
    is247: true,
    sourceKey: "fire-service",
  },
  {
    title: "পীরগঞ্জ ফায়ার স্টেশন",
    phone: "01730009134",
    category: "fire_service",
    upazilaSlug: "pirganj",
    is247: true,
    sourceKey: "fire-service",
  },
  {
    title: "বালিয়াডাঙ্গী ফায়ার স্টেশন",
    phone: "01733999627",
    category: "fire_service",
    upazilaSlug: "baliadangi",
    is247: true,
    sourceKey: "fire-service",
  },
  {
    title: "রাণীশংকৈল ফায়ার স্টেশন",
    phone: "01319129550",
    category: "fire_service",
    upazilaSlug: "ranisankail",
    is247: true,
    sourceKey: "fire-service",
  },
  {
    title: "হরিপুর ফায়ার স্টেশন",
    phone: "01730815530",
    category: "fire_service",
    upazilaSlug: "haripur",
    is247: true,
    sourceKey: "fire-service",
  },
  {
    title: "ঠাকুরগাঁও সদর থানা",
    phone: "01320137381",
    category: "police",
    upazilaSlug: "sadar",
    is247: true,
    sourceKey: "police",
  },
  {
    title: "বালিয়াডাঙ্গী থানা",
    phone: "01320137407",
    category: "police",
    upazilaSlug: "baliadangi",
    is247: true,
    sourceKey: "police",
  },
  {
    title: "রাণীশংকৈল থানা",
    phone: "01320137433",
    category: "police",
    upazilaSlug: "ranisankail",
    is247: true,
    sourceKey: "police",
  },
  {
    title: "পীরগঞ্জ থানা",
    phone: "01320137459",
    category: "police",
    upazilaSlug: "pirganj",
    is247: true,
    sourceKey: "police",
  },
  {
    title: "হরিপুর থানা",
    phone: "01320137485",
    category: "police",
    upazilaSlug: "haripur",
    is247: true,
    sourceKey: "police",
  },
  {
    title: "রুহিয়া থানা",
    phone: "01320137511",
    category: "police",
    upazilaSlug: "sadar",
    is247: true,
    sourceKey: "police",
  },
  {
    title: "সিভিল সার্জন কার্যালয়, ঠাকুরগাঁও",
    phone: "02589932096",
    category: "health_office",
    upazilaSlug: "sadar",
    is247: false,
    sourceKey: "civil-surgeon",
  },
]

export const SEED_AMBULANCES: readonly SeedAmbulance[] = [
  {
    slug: "sadar-hospital-ambulance",
    name: "সদর হাসপাতালের অ্যাম্বুলেন্স",
    upazilaSlug: "sadar",
    phonePrimary: "01725496106",
    sourceKey: "court-directory",
  },
  {
    slug: "pirganj-uhc-ambulance",
    name: "পীরগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্সের অ্যাম্বুলেন্স",
    upazilaSlug: "pirganj",
    phonePrimary: "01701248746",
    sourceKey: "district-portal",
  },
  {
    slug: "ranisankail-uhc-ambulance",
    name: "রাণীশংকৈল উপজেলা স্বাস্থ্য কমপ্লেক্সের অ্যাম্বুলেন্স",
    upazilaSlug: "ranisankail",
    phonePrimary: "01701248747",
    sourceKey: "district-portal",
  },
  {
    slug: "baliadangi-uhc-ambulance",
    name: "বালিয়াডাঙ্গী উপজেলা স্বাস্থ্য কমপ্লেক্সের অ্যাম্বুলেন্স",
    upazilaSlug: "baliadangi",
    phonePrimary: "01701248744",
    sourceKey: "district-portal",
  },
  {
    slug: "haripur-uhc-ambulance",
    name: "হরিপুর উপজেলা স্বাস্থ্য কমপ্লেক্সের অ্যাম্বুলেন্স",
    upazilaSlug: "haripur",
    phonePrimary: "01701248745",
    sourceKey: "district-portal",
  },
]
