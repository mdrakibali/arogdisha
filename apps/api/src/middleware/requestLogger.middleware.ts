import { createMiddleware } from "hono/factory"
import { routePath } from "hono/route"

import type { AppContext } from "../types/env"
import { logger } from "../utils/logger"

export const requestLogger = createMiddleware<AppContext>(async (c, next) => {
  const start = Date.now()
  await next()

  const requestId = c.get("requestId") ?? "unknown"
  const durationMs = Date.now() - start
  const status = c.res.status
  const payload = {
    requestId,
    method: c.req.method,
    route: routePath(c, -1) || "unmatched",
    status,
    durationMs,
  }

  if (status >= 500) {
    logger.error("Request failed", payload)
  } else if (status >= 400) {
    logger.warn("Request rejected", payload)
  } else if (c.env?.LOG_LEVEL !== "warn" && c.env?.LOG_LEVEL !== "error") {
    logger.info("Request completed", payload)
  }
})
