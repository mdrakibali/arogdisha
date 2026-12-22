import { createMiddleware } from "hono/factory"

import type { AppContext } from "../../../types/env"

export const acceptEmptyArchiveBody = createMiddleware<AppContext>(
  async (c, next) => {
    // Some older callers always set Content-Type, even on a bodyless DELETE.
    if (c.req.raw.body === null) c.req.bodyCache.json = Promise.resolve({})
    await next()
  },
)
