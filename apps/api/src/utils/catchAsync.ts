import type { RouteConfig, RouteHandler } from "@hono/zod-openapi"
import type { Context, Env, Next } from "hono"

import { createDatabaseConnection } from "../db"
import { errorHandler } from "../middleware/errorHandler.middleware"
import type { AppContext } from "../types/env"

export function catchAsync<R extends RouteConfig, E extends Env = AppContext>(
  fn: RouteHandler<R, E>,
): RouteHandler<R, E> {
  return (async (
    c: Parameters<RouteHandler<R, E>>[0],
    next: Next,
  ) => {
    try {
      return await fn(c, next)
    } catch (error) {
      return errorHandler(
        error instanceof Error ? error : new Error(String(error)),
        c as unknown as Context<AppContext>,
      )
    }
  }) as RouteHandler<R, E>
}

export function catchAsyncWithDb<
  R extends RouteConfig,
  E extends Env = AppContext,
>(fn: RouteHandler<R, E>): RouteHandler<R, E> {
  return (async (c: Parameters<RouteHandler<R, E>>[0], next: Next) => {
    let conn: Awaited<ReturnType<typeof createDatabaseConnection>> | undefined
    try {
      conn = await createDatabaseConnection(
        (c as unknown as Context<AppContext>).env,
      )
      ;(c as unknown as Context<AppContext>).set("db", conn.db)
      return await fn(c, next)
    } catch (error) {
      return errorHandler(
        error instanceof Error ? error : new Error(String(error)),
        c as unknown as Context<AppContext>,
      )
    } finally {
      if (conn) {
        await conn.close()
      }
    }
  }) as RouteHandler<R, E>
}
