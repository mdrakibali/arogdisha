import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { config as loadDotenv, parse } from "dotenv"
import { drizzle } from "drizzle-orm/node-postgres"
import { Client } from "pg"

import { withPublicSearchPath } from "./client"
import {
  emergencyContacts,
  medicalTests,
  specialties,
  upazilas,
} from "./schema"
import { seedPhase06SampleFixtures } from "./seed-fixtures"
import { seedPhase07SampleFixtures } from "./seed-phase07-fixtures"
import { seedPhase08SampleFixtures } from "./seed-phase08-fixtures"

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1"])

export function isNeonHost(hostname: string): boolean {
  return /^[^.]+\.(?:[^.]+\.)*neon\.tech$/i.test(hostname)
}

export function isAllowedSeedHost(
  hostname: string,
  allowRemoteDevSeed = false,
): boolean {
  if (allowRemoteDevSeed) return true
  if (LOOPBACK_HOSTS.has(hostname) || hostname.startsWith("/")) return true
  return isNeonHost(hostname)
}

export function loadDevVarsFallback(cwd = process.cwd()): void {
  const devVarsPath = resolve(cwd, ".dev.vars")
  if (!existsSync(devVarsPath)) return

  const parsed = parse(readFileSync(devVarsPath, "utf8"))
  for (const [key, value] of Object.entries(parsed)) {
    if (process.env[key] === undefined && value.trim() !== "") {
      process.env[key] = value
    }
  }
}

export function resolveSeedDatabaseUrl(
  env: Record<string, string | undefined> = process.env,
): string {
  const databaseUrl =
    env.DATABASE_URL?.trim() ||
    env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE?.trim()

  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL or CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE is required to run development seed.",
    )
  }

  return withPublicSearchPath(databaseUrl)
}

export async function runSeed() {
  // Prefer explicit shell env, then .dev.vars (Wrangler/Neon dev), then .env.
  loadDevVarsFallback()
  loadDotenv()

  const appEnv = process.env.APP_ENV ?? process.env.NODE_ENV ?? "development"
  if (!["development", "test"].includes(appEnv)) {
    throw new Error(
      `Refusing to run the development seed with APP_ENV/NODE_ENV="${appEnv}". Allowed: development, test.`,
    )
  }

  const databaseUrl = resolveSeedDatabaseUrl()
  const client = new Client({ connectionString: databaseUrl })
  if (
    !isAllowedSeedHost(
      client.host,
      process.env.ALLOW_REMOTE_DEV_SEED === "true",
    )
  ) {
    throw new Error(
      `Refusing to run development seed against host "${client.host}". Use localhost, Neon dev branch, or set ALLOW_REMOTE_DEV_SEED=true.`,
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
          { slug: "surgery", name: "জেনারেল সার্জারি", iconName: "scissors" },
          { slug: "ent", name: "নাক, কান ও গলা", iconName: "ear" },
          { slug: "dermatology", name: "চর্ম ও যৌন", iconName: "sparkles" },
          { slug: "ophthalmology", name: "চক্ষু রোগ", iconName: "eye" },
          { slug: "neurology", name: "নিউরোলজি", iconName: "brain" },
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
          {
            title: "ফায়ার সার্ভিস ও সিভিল ডিফেন্স (জাতীয়)",
            phone: "102",
            category: "fire_service",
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

const isMainModule =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href

if (isMainModule) {
  runSeed().catch((error: unknown) => {
    console.error(
      "[db:seed] Failed:",
      error instanceof Error ? error.message : "Unknown error",
    )
    process.exit(1)
  })
}
