import { createMiddleware } from "hono/factory"

import { createDatabaseConnection } from "../db"
import type { AppContext } from "../types/env"

export const dbMiddleware = createMiddleware<AppContext>(async (c, next) => {
  const conn = await createDatabaseConnection(c.env)
  c.set("db", conn.db)
  try {
    await next()
  } finally {
    await conn.close()
  }
})

