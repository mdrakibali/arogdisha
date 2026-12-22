import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { config as loadDotenv, parse } from "dotenv"
import { defineConfig } from "drizzle-kit"

import { isPooledNeonHost, stripChannelBinding } from "./src/db/client"

const devVarsPath = resolve(process.cwd(), ".dev.vars")
const devVars = existsSync(devVarsPath)
  ? parse(readFileSync(devVarsPath, "utf8"))
  : {}

loadDotenv()

const envDatabaseUrl = process.env.DATABASE_URL?.trim() ?? ""
const devDirectUrl =
  devVars.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE?.trim() ||
  devVars.DATABASE_URL?.trim() ||
  ""

function resolveMigrationUrl(): string {
  // drizzle-kit preloads .env before evaluating this config; prefer .dev.vars
  // direct Neon connection when .env only provides localhost or a -pooler URL.
  if (devDirectUrl) {
    if (!envDatabaseUrl) return devDirectUrl
    try {
      const host = new URL(envDatabaseUrl).hostname
      if (
        host === "127.0.0.1" ||
        host === "localhost" ||
        isPooledNeonHost(host)
      ) {
        return devDirectUrl
      }
    } catch {
      return devDirectUrl
    }
  }
  return envDatabaseUrl
}

const databaseUrl = resolveMigrationUrl()

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  strict: true,
  verbose: true,
  dbCredentials: {
    url: stripChannelBinding(databaseUrl),
  },
})
