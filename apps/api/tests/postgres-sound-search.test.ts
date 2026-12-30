import { soundKey } from "@arogdisha/utils"
import { sql } from "drizzle-orm"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { soundKeySql, soundsLike } from "../src/utils/sound-match"
import { pgBin, startMigratedPostgres } from "./helpers/postgres"

type TestDatabase = Awaited<ReturnType<typeof startMigratedPostgres>>

const NAMES = [
  "ডাঃ মোঃ জাহাঙ্গীর আলম",
  "হৃদরোগ, বক্ষব্যাধি ও স্বাস্থ্য",
  "গ্রীন ডায়াগনস্টিক সেন্টার (Green)",
  "ডিজিটাল এক্স-রে: হাঁটু/ঘাড় 'L/S'",
  "ঠাকুরগাঁও, পীরগঞ্জ, রাণীশংকৈল",
  "আন্নি মুন্নি চক্ষু কেন্দ্র",
  // The same letters as one sign and as two.
  "হাড় ও দাঁতের ডা\u09af\u09bcা",
  "নির্যাতন ও সমাজসেবা কার্যালয়, র\u200d্যাব",
  "হা\u09dc \u09dc\u09dd\u09df",
]

describe.skipIf(!pgBin)("search by sound in the database", () => {
  let server: TestDatabase

  beforeAll(async () => {
    server = await startMigratedPostgres()
  }, 30_000)

  afterAll(async () => {
    await server?.stop()
  }, 15_000)

  it.each(NAMES)("builds the same key in SQL and in code: %s", async (name) => {
    const { rows } = await server.db.execute<{ key: string }>(
      sql`select ${soundKeySql(sql`${name}::text`)} as key`,
    )
    expect(rows[0]?.key).toBe(soundKey(name))
  })

  it("finds a Bangla name typed in Latin letters", async () => {
    const found = async (query: string) => {
      const match = soundsLike(sql`${NAMES[0]}::text`, query)
      const { rows } = await server.db.execute<{ found: boolean }>(
        sql`select ${match} as found`,
      )
      return rows[0]?.found
    }
    expect(await found("jahangir alom")).toBe(true)
    expect(await found("dr. kamal")).toBe(false)
  })
})
