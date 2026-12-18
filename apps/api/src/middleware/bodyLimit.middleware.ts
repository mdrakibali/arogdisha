import { createMiddleware } from "hono/factory"

import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"

export const MAX_JSON_BODY_BYTES = 1024 * 1024 // 1 MB

export function createBodyLimitMiddleware(maxBytes = MAX_JSON_BODY_BYTES) {
  return createMiddleware<AppContext>(async (c, next) => {
    const contentLength = c.req.header("content-length")
    if (contentLength) {
      const bytes = Number(contentLength)
      if (Number.isFinite(bytes) && bytes > maxBytes) {
        throw ApiError.payloadTooLarge()
      }
    }

    await next()
  })
}

export const bodyLimitMiddleware = createBodyLimitMiddleware()

