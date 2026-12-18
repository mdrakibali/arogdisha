import type { RouteConfig, RouteHandler } from "@hono/zod-openapi"
import type { Context, Env, Next } from "hono"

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
