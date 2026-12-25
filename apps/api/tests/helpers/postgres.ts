import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { isAbsolute, join } from "node:path"
import { fileURLToPath } from "node:url"

import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { Client } from "pg"

import * as schema from "../../src/db/schema"

export const pgBin = process.env.AROGDISHA_TEST_PG_BIN

/** Starts a private PostgreSQL on a Unix socket and applies every migration. */
export async function startMigratedPostgres() {
  if (!pgBin || !isAbsolute(pgBin))
    throw new Error("AROGDISHA_TEST_PG_BIN must be an absolute path")
  const directory = mkdtempSync(join(tmpdir(), "arog-pg-"))
  const data = join(directory, "data")
  const control = (command: string, args: string[]) =>
    execFileSync(join(pgBin, command), args, { encoding: "utf8" })
  control("initdb", [
    "-D",
    data,
    "--no-locale",
    "--encoding=UTF8",
    "--username=arogdisha",
    "--auth=trust",
  ])
  control("pg_ctl", [
    "-D",
    data,
    "-l",
    join(directory, "postgres.log"),
    "-o",
    `-k "${directory}" -c listen_addresses=''`,
    "-w",
    "start",
  ])
  const client = new Client({
    host: directory,
    port: 5432,
    user: "arogdisha",
    database: "postgres",
  })
  await client.connect()
  const db = drizzle(client, { schema })
  await migrate(db, {
    migrationsFolder: fileURLToPath(new URL("../../drizzle", import.meta.url)),
  })
  const url = new URL("postgresql://arogdisha@localhost/postgres")
  url.searchParams.set("host", directory)
  return {
    db,
    url: url.href,
    stop: async () => {
      await client.end()
      control("pg_ctl", ["-D", data, "-m", "fast", "-w", "stop"])
      rmSync(directory, { recursive: true, force: true })
    },
  }
}
