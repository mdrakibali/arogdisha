import type { RouteConfig, RouteHandler } from "@hono/zod-openapi"

import { createDatabaseConnection } from "../db"
import type { AppContext } from "../types/env"

type RouteResult<R extends RouteConfig> = Awaited<ReturnType<RouteHandler<R, AppContext>>>
type AsyncRoute<R extends RouteConfig> = (
  ...args: Parameters<RouteHandler<R, AppContext>>
) => Promise<RouteResult<R>>

export function catchAsyncWithDb<R extends RouteConfig>(
  fn: AsyncRoute<R>,
): AsyncRoute<R> {
  return (c, next) => {
    if (c.get("db")) return fn(c, next)

    return createDatabaseConnection(c.env).then<RouteResult<R>>((conn) => {
      c.set("db", conn.db)
      return fn(c, next).finally(conn.close)
    })
  }
}
