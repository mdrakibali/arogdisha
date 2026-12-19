import "dotenv/config"
import { defineConfig } from "drizzle-kit"

import { withPublicSearchPath } from "./src/db/client"

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  strict: true,
  verbose: true,
  dbCredentials: {
    url: withPublicSearchPath(process.env.DATABASE_URL ?? ""),
  },
})
