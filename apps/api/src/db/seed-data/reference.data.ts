import type { medicalTests, specialties, upazilas } from "../schema"

type SeedUpazila = typeof upazilas.$inferInsert
type SeedSpecialty = typeof specialties.$inferInsert
type SeedMedicalTest = typeof medicalTests.$inferInsert

export const SEED_UPAZILAS: SeedUpazila[] = [
  { slug: "sadar", name: "ঠাকুরগাঁও সদর" },
  { slug: "pirganj", name: "পীরগঞ্জ" },
  { slug: "ranisankail", name: "রাণীশংকৈল" },
  { slug: "baliadangi", name: "বালিয়াডাঙ্গী" },
  { slug: "haripur", name: "হরিপুর" },
]

export const SEED_SPECIALTIES: SeedSpecialty[] = [
  { slug: "medicine", name: "মেডিসিন", iconName: "stethoscope" },
  { slug: "gynecology", name: "গাইনি ও প্রসূতি", iconName: "baby" },
  { slug: "pediatrics", name: "শিশু রোগ", iconName: "smile" },
  { slug: "cardiology", name: "হৃদরোগ", iconName: "heart-pulse" },
  { slug: "orthopedics", name: "অর্থোপেডিকস", iconName: "bone" },
  { slug: "surgery", name: "জেনারেল সার্জারি", iconName: "scissors" },
  { slug: "ent", name: "নাক, কান ও গলা", iconName: "ear" },
  { slug: "dermatology", name: "চর্ম ও যৌন", iconName: "sparkles" },
  { slug: "ophthalmology", name: "চক্ষু রোগ", iconName: "eye" },
  { slug: "neurology", name: "নিউরোলজি", iconName: "brain" },
]

export const SEED_MEDICAL_TESTS: SeedMedicalTest[] = [
  {
    slug: "cbc",
    category: "blood",
    name: "সম্পূর্ণ রক্ত পরীক্ষা (CBC)",
    shortName: "CBC",
    keywords: ["cbc", "blood", "রক্ত", "হিমোগ্লোবিন"],
  },
  {
    slug: "ecg",
    category: "imaging",
    name: "ইসিজি (ECG)",
    shortName: "ECG",
    keywords: ["ecg", "heart", "ইসিজি", "হৃদরোগ"],
  },
  {
    slug: "rbs",
    category: "blood",
    name: "রক্তের শর্করা (RBS / FBS)",
    shortName: "RBS",
    keywords: ["sugar", "diabetes", "rbs", "fbs", "ডায়াবেটিস"],
  },
  {
    slug: "lipid-profile",
    category: "blood",
    name: "লিপিড প্রোফাইল (Lipid Profile)",
    shortName: "Lipid Profile",
    keywords: ["cholesterol", "lipid", "কোলেস্টেরল"],
  },
  {
    slug: "serum-creatinine",
    category: "blood",
    name: "সিরাম ক্রিয়েটিনিন (Serum Creatinine)",
    shortName: "Creatinine",
    keywords: ["kidney", "creatinine", "কিডনি"],
  },
  {
    slug: "chest-xray",
    category: "imaging",
    name: "বুকের এক্স-রে (Chest X-Ray P/A)",
    shortName: "Chest X-Ray",
    keywords: ["xray", "chest", "এক্স-রে"],
  },
  {
    slug: "usg-whole-abdomen",
    category: "imaging",
    name: "আল্ট্রাসনোগ্রাম (Whole Abdomen)",
    shortName: "USG",
    keywords: ["usg", "ultrasound", "আল্ট্রাসনোগ্রাম"],
  },
  {
    slug: "urine-re",
    category: "other",
    name: "প্রস্রাব পরীক্ষা (Urine R/E)",
    shortName: "Urine R/E",
    keywords: ["urine", "প্রস্রাব"],
  },
  {
    slug: "hbsag",
    category: "blood",
    name: "হেপাটাইটিস বি স্ক্রিনিং (HBsAg)",
    shortName: "HBsAg",
    keywords: ["hepatitis", "hbsag", "জন্ডিস"],
  },
  {
    slug: "dengue-ns1",
    category: "blood",
    name: "ডেঙ্গু এনএস১ অ্যান্টিজেন (Dengue NS1)",
    shortName: "Dengue NS1",
    keywords: ["dengue", "ns1", "ডেঙ্গু"],
  },
]
