import type { RouteConfig, RouteHandler } from "@hono/zod-openapi"

import { createDatabaseConnection } from "../db"
import type { AppContext } from "../types/env"

export function catchAsyncWithDb<R extends RouteConfig>(
  fn: RouteHandler<R, AppContext>,
): RouteHandler<R, AppContext> {
  return (c, next) => {
    if (c.get("db")) return fn(c, next)

    return createDatabaseConnection(c.env).then(async (conn) => {
      c.set("db", conn.db)
      try {
        return await fn(c, next)
      } finally {
        await conn.close()
      }
    }) as ReturnType<RouteHandler<R, AppContext>>
  }
}
