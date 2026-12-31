import { bodyLimit } from "hono/body-limit"
import { createMiddleware } from "hono/factory"

import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"
import { MAX_R2_UPLOAD_BYTES } from "../utils/r2"

export const MAX_JSON_BODY_BYTES = 1024 * 1024 // 1 MB

export function createBodyLimitMiddleware(maxBytes = MAX_JSON_BODY_BYTES) {
  const limit = bodyLimit({
    maxSize: maxBytes,
    onError: () => {
      throw ApiError.payloadTooLarge()
    },
  })
  return createMiddleware<AppContext>((c, next) => {
    if (Number(c.req.header("content-length")) > maxBytes) {
      throw ApiError.payloadTooLarge()
    }
    return limit(c, next)
  })
}

const limitJson = createBodyLimitMiddleware()
const limitMultipart = createBodyLimitMiddleware(
  MAX_R2_UPLOAD_BYTES + 256 * 1024,
)

export const bodyLimitMiddleware = createMiddleware<AppContext>((c, next) =>
  c.req.method === "POST" && c.req.path === "/api/v1/admin/files/upload"
    ? limitMultipart(c, next)
    : limitJson(c, next),
)
