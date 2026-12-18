import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Client } from "pg"

import type { Bindings } from "../types/env"
import * as schema from "./schema"

export type Database = NodePgDatabase<typeof schema>

export interface DatabaseConnection {
  db: Database
  close: () => Promise<void>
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
    return hyperdriveUrl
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

  return localUrl
}

export async function createDatabaseConnection(
  env?: Bindings,
): Promise<DatabaseConnection> {
  const connectionString = resolveConnectionString(env)
  const client = new Client({ connectionString })
  await client.connect()

  const db = drizzle(client, { schema })
  return {
    db,
    close: async () => {
      await client.end()
    },
  }
}

