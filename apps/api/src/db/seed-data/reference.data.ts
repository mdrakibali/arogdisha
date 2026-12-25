import type { specialties, upazilas } from "../schema"

type SeedUpazila = typeof upazilas.$inferInsert
type SeedSpecialty = typeof specialties.$inferInsert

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
  { slug: "psychiatry", name: "মানসিক রোগ", iconName: "brain" },
  { slug: "urology", name: "ইউরোলজি", iconName: "activity" },
  { slug: "nephrology", name: "কিডনি রোগ", iconName: "activity" },
  { slug: "chest-diseases", name: "বক্ষব্যাধি", iconName: "stethoscope" },
  { slug: "diabetology", name: "ডায়াবেটিস", iconName: "pill" },
  { slug: "oncology", name: "ক্যান্সার ও রক্তরোগ", iconName: "activity" },
  { slug: "pediatric-surgery", name: "শিশু সার্জারি", iconName: "baby" },
  {
    slug: "physical-medicine",
    name: "ব্যথা ও ফিজিক্যাল মেডিসিন",
    iconName: "bone",
  },
]
