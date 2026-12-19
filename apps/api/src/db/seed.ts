import "dotenv/config"
import { drizzle } from "drizzle-orm/node-postgres"
import { Client } from "pg"

import {
  emergencyContacts,
  medicalTests,
  specialties,
  upazilas,
} from "./schema"
import { seedPhase06SampleFixtures } from "./seed-fixtures"
import { seedPhase07SampleFixtures } from "./seed-phase07-fixtures"
import { seedPhase08SampleFixtures } from "./seed-phase08-fixtures"

async function runSeed() {
  const appEnv = process.env.APP_ENV ?? process.env.NODE_ENV ?? "development"
  if (!["development", "test"].includes(appEnv)) {
    throw new Error(
      `Refusing to run the development seed with APP_ENV/NODE_ENV="${appEnv}". Allowed: development, test.`,
    )
  }

  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to run development seed.")
  }

  const client = new Client({ connectionString: databaseUrl })
  if (
    !["localhost", "127.0.0.1", "::1"].includes(client.host) &&
    !client.host.startsWith("/")
  ) {
    throw new Error(
      "Development seeds require a loopback or Unix-socket database.",
    )
  }
  await client.connect()

  try {
    const db = drizzle(client)

    await db.transaction(async (tx) => {
      await tx
        .insert(upazilas)
        .values([
          { slug: "sadar", name: "ঠাকুরগাঁও সদর" },
          { slug: "pirganj", name: "পীরগঞ্জ" },
          { slug: "ranisankail", name: "রাণীশংকৈল" },
          { slug: "baliadangi", name: "বালিয়াডাঙ্গী" },
          { slug: "haripur", name: "হরিপুর" },
        ])
        .onConflictDoNothing({ target: upazilas.slug })

      await tx
        .insert(specialties)
        .values([
          { slug: "medicine", name: "মেডিসিন", iconName: "stethoscope" },
          { slug: "gynecology", name: "গাইনি ও প্রসূতি", iconName: "baby" },
          { slug: "pediatrics", name: "শিশু রোগ", iconName: "smile" },
          { slug: "cardiology", name: "হৃদরোগ", iconName: "heart-pulse" },
          { slug: "orthopedics", name: "অর্থোপেডিকস", iconName: "bone" },
        ])
        .onConflictDoNothing({ target: specialties.slug })

      await tx
        .insert(medicalTests)
        .values([
          {
            slug: "cbc",
            category: "blood",
            name: "সম্পূর্ণ রক্ত পরীক্ষা (CBC)",
            shortName: "CBC",
            keywords: ["cbc", "blood", "রক্ত"],
          },
          {
            slug: "ecg",
            category: "imaging",
            name: "ইসিজি (ECG)",
            shortName: "ECG",
            keywords: ["ecg", "heart", "ইসিজি"],
          },
        ])
        .onConflictDoNothing({ target: medicalTests.slug })

      await tx
        .insert(emergencyContacts)
        .values([
          {
            title: "স্বাস্থ্য বাতায়ন (সরকারি হেল্পলাইন)",
            phone: "16263",
            category: "national_helpline",
            is247: true,
          },
          {
            title: "জাতীয় জরুরি সেবা",
            phone: "999",
            category: "national_emergency",
            is247: true,
          },
        ])
        .onConflictDoNothing()

      await seedPhase06SampleFixtures(tx)
      await seedPhase07SampleFixtures(tx)
      await seedPhase08SampleFixtures(tx)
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
