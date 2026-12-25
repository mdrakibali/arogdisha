import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { config as loadDotenv, parse } from "dotenv"
import { drizzle } from "drizzle-orm/node-postgres"
import { Client } from "pg"

import { withPublicSearchPath } from "./client"
import { seedDirectory, seedReferenceData } from "./seed-directory"
import { seedPhase06SampleFixtures } from "./seed-fixtures"
import { seedPhase07SampleFixtures } from "./seed-phase07-fixtures"
import { seedPhase08SampleFixtures } from "./seed-phase08-fixtures"

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1"])

export function isLoopbackHost(hostname: string): boolean {
  return LOOPBACK_HOSTS.has(hostname) || hostname.startsWith("/")
}

export function isNeonHost(hostname: string): boolean {
  return /^[^.]+\.(?:[^.]+\.)*neon\.tech$/i.test(hostname)
}

export function isAllowedSeedHost(
  hostname: string,
  allowRemoteDevSeed = false,
): boolean {
  if (allowRemoteDevSeed) return true
  if (isLoopbackHost(hostname)) return true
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
  // Invented records are for isolated test databases only. A shared database
  // always receives the sourced directory instead.
  const sampleFixtures = process.env.SEED_SAMPLE_FIXTURES === "true"
  if (sampleFixtures && !isLoopbackHost(client.host)) {
    throw new Error(
      `Refusing to insert sample fixtures on host "${client.host}". They are allowed on a local database only.`,
    )
  }
  await client.connect()

  try {
    const db = drizzle(client)

    await db.transaction(async (tx) => {
      await seedReferenceData(tx)

      if (sampleFixtures) {
        await seedPhase06SampleFixtures(tx)
        await seedPhase07SampleFixtures(tx)
        await seedPhase08SampleFixtures(tx)
      } else {
        await seedDirectory(tx)
      }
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
