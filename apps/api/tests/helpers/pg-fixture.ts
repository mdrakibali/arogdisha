import { drizzle } from "drizzle-orm/node-postgres"
import { Client } from "pg"
import { vi } from "vitest"

import * as schema from "../../src/db/schema"

type QueryFixture = unknown[][] | Record<string, unknown>[] | Error

export function databaseFixture(...responses: QueryFixture[]) {
  const client = new Client()
  vi.spyOn(client, "query").mockImplementation(() => {
    const response = responses.shift()
    return response instanceof Error
      ? Promise.reject(response)
      : Promise.resolve({ rows: response ?? [] })
  })
  const queries: { query: string; params: unknown[] }[] = []
  const db = drizzle(client, {
    schema,
    logger: { logQuery: (query, params) => queries.push({ query, params }) },
  })
  return { db, queries }
}
