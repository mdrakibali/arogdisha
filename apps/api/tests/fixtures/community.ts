import { drizzle } from "drizzle-orm/node-postgres"
import { Client, type QueryConfig } from "pg"
import { vi } from "vitest"

import * as schema from "../../src/db/schema"
import type { AuthUser } from "../../src/types/env"

export const id = "12345678-1234-4abc-abcd-123456789abc"
export const targetId = "22222222-1234-4abc-abcd-123456789abc"
export const date = "2026-01-01T00:00:00.000Z"
export const author = "test-owner"
export const moderator: AuthUser = {
  id: "test-moderator",
  role: "MODERATOR",
  status: "ACTIVE",
  name: "Demo",
  email: "test@example.test",
  emailVerified: true,
  createdAt: new Date(date),
  updatedAt: new Date(date),
}

export function review(status = "APPROVED") {
  return [
    id,
    author,
    "doctor",
    targetId,
    4,
    null,
    "Synthetic review",
    "Synthetic redaction",
    status,
    null,
    null,
    date,
    date,
    date,
  ]
}

export function contribution(status = "PENDING", version = 1) {
  return [
    id,
    author,
    "correction",
    "doctor",
    targetId,
    status,
    null,
    version,
    date,
    date,
  ]
}

export function revision(payload: unknown) {
  return [id, id, 1, payload, { changedFields: ["workplace"] }, null]
}

export function databaseFixture(...rows: (unknown[][] | Error)[]) {
  const client = new Client()
  vi.spyOn(client, "query").mockImplementation(
    (config: string | QueryConfig) => {
      const query = typeof config === "string" ? config : config.text
      if (/^(begin|commit|rollback)$/i.test(query))
        return Promise.resolve({ rows: [] })
      const result = rows.shift()
      return result instanceof Error
        ? Promise.reject(result)
        : Promise.resolve({ rows: result ?? [] })
    },
  )
  const queries: { sql: string; params: unknown[] }[] = []
  const db = drizzle(client, {
    schema,
    logger: { logQuery: (sql, params) => queries.push({ sql, params }) },
  })
  return { db, queries }
}
