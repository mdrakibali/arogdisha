import "dotenv/config"
import { drizzle } from "drizzle-orm/node-postgres"
import { Client } from "pg"

import {
  emergencyContacts,
  medicalTests,
  specialties,
  upazilas,
} from "./schema"

async function runSeed() {
  const appEnv = process.env.APP_ENV ?? process.env.NODE_ENV ?? "development"
  if (appEnv === "production") {
    throw new Error("Refusing to run development seed in production environment.")
  }

  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to run development seed.")
  }

  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    const db = drizzle(client)

    await db.transaction(async (tx) => {
      await tx
        .insert(upazilas)
        .values([
          { slug: "sadar", nameBn: "ঠাকুরগাঁও সদর", nameEn: "Thakurgaon Sadar" },
          { slug: "pirganj", nameBn: "পীরগঞ্জ", nameEn: "Pirganj" },
          { slug: "ranisankail", nameBn: "রাণীশংকৈল", nameEn: "Ranisankail" },
          { slug: "baliadangi", nameBn: "বালিয়াডাঙ্গী", nameEn: "Baliadangi" },
          { slug: "haripur", nameBn: "হরিপুর", nameEn: "Haripur" },
        ])
        .onConflictDoNothing({ target: upazilas.slug })

      await tx
        .insert(specialties)
        .values([
          { slug: "medicine", nameBn: "মেডিসিন", nameEn: "Medicine" },
          { slug: "gynecology", nameBn: "গাইনি ও প্রসূতি", nameEn: "Gynecology & Obstetrics" },
          { slug: "pediatrics", nameBn: "শিশু রোগ", nameEn: "Pediatrics" },
          { slug: "cardiology", nameBn: "হৃদরোগ", nameEn: "Cardiology" },
          { slug: "orthopedics", nameBn: "অর্থোপেডিকস", nameEn: "Orthopedics" },
        ])
        .onConflictDoNothing({ target: specialties.slug })

      await tx
        .insert(medicalTests)
        .values([
          {
            slug: "cbc",
            category: "blood",
            nameBn: "সম্পূর্ণ রক্ত পরীক্ষা (CBC)",
            nameEn: "Complete Blood Count (CBC)",
            shortName: "CBC",
            keywords: ["cbc", "blood", "রক্ত"],
          },
          {
            slug: "ecg",
            category: "imaging",
            nameBn: "ইসিজি (ECG)",
            nameEn: "Electrocardiogram (ECG)",
            shortName: "ECG",
            keywords: ["ecg", "heart", "ইসিজি"],
          },
        ])
        .onConflictDoNothing({ target: medicalTests.slug })

      await tx
        .insert(emergencyContacts)
        .values([
          {
            titleBn: "স্বাস্থ্য বাতায়ন (সরকারি হেল্পলাইন)",
            phone: "16263",
            category: "national_helpline",
            is247: true,
          },
          {
            titleBn: "জাতীয় জরুরি সেবা",
            phone: "999",
            category: "national_emergency",
            is247: true,
          },
        ])
        .onConflictDoNothing()
    })

    console.info("[db:seed] Development reference seed completed.")
  } finally {
    await client.end()
  }
}

runSeed().catch((error: unknown) => {
  console.error(
    "[db:seed] Failed:",
    error instanceof Error ? error.message : "Unknown error",
  )
  process.exit(1)
})

