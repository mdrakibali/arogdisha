import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Client } from "pg"

import type { Bindings } from "../types/env"
import { logger } from "../utils/logger"
import * as schema from "./schema"

export type Database = NodePgDatabase<typeof schema>

export interface DatabaseConnection {
  db: Database
  close: () => Promise<void>
}

/**
 * Pins `search_path=public` as a startup option. Neon's PgBouncer pooler
 * (`*-pooler.*` hosts) rejects startup `options` with 08P01, so pooled
 * connections keep the role's default search_path (`"$user", public`) instead.
 * Direct and Hyperdrive-proxied connections still receive the pinned option.
 */
export function isPooledNeonHost(hostname: string) {
  return /^[^.]+-pooler(\.[^.]+)*\.neon\.tech$/i.test(hostname)
}

export function withPublicSearchPath(connectionString: string) {
  try {
    const url = new URL(connectionString)
    if (isPooledNeonHost(url.hostname)) return connectionString
    const options = url.searchParams.get("options")
    if (!options?.includes("search_path")) {
      url.searchParams.set(
        "options",
        options ? `${options} -c search_path=public` : "-c search_path=public",
      )
    }
    return url.toString()
  } catch {
    return connectionString
  }
}

export function stripChannelBinding(connectionString: string): string {
  try {
    const url = new URL(connectionString)
    url.searchParams.delete("channel_binding")
    return url.toString()
  } catch {
    return connectionString
      .replace(/([?&])channel_binding=[^&]*(&|$)/g, "$1")
      .replace(/[?&]$/, "")
  }
}

export function resolveConnectionString(env?: Bindings): string {
  const appEnv = env?.APP_ENV ?? "development"
  const hyperdriveUrl = env?.HYPERDRIVE?.connectionString

  if (appEnv !== "development" && appEnv !== "test") {
    if (!hyperdriveUrl) {
      throw new Error(
        "[Database] HYPERDRIVE binding is required in non-development environments.",
      )
    }
    return withPublicSearchPath(stripChannelBinding(hyperdriveUrl))
  }

  const localUrl =
    env?.DATABASE_URL ??
    (typeof process !== "undefined" ? process.env?.DATABASE_URL : undefined) ??
    hyperdriveUrl

  if (!localUrl) {
    throw new Error(
      "[Database] DATABASE_URL or HYPERDRIVE binding is missing for local development.",
    )
  }

  return withPublicSearchPath(stripChannelBinding(localUrl))
}

export async function createDatabaseConnection(
  env?: Bindings,
): Promise<DatabaseConnection> {
  const connectionString = resolveConnectionString(env)
  const isDevOrTest =
    (env?.APP_ENV ?? "development") === "development" || env?.APP_ENV === "test"
  const client = new Client({
    connectionString,
    connectionTimeoutMillis: isDevOrTest ? 15000 : 5000,
    query_timeout: isDevOrTest ? 15000 : 8000,
  })
  try {
    await client.connect()
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? error.code
        : undefined
    logger.warn("Database connection failed", {
      code:
        typeof code === "string" &&
        /^(?:[0-9A-Z]{5}|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND)$/.test(
          code,
        )
          ? code
          : "UNCLASSIFIED",
    })
    await client.end().catch(() => undefined)
    throw error
  }

  const db = drizzle(client, { schema })
  return {
    db,
    close: async () => {
      await client.end()
    },
  }
}
