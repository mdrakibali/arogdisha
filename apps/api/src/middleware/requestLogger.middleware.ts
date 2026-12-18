import { createMiddleware } from "hono/factory"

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
    path: c.req.path,
    status,
    durationMs,
  }

  if (status >= 500) {
    logger.error("Request failed", payload)
  } else if (status >= 400) {
    logger.warn("Request rejected", payload)
  } else {
    logger.info("Request completed", payload)
  }
})

