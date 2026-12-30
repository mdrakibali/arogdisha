import { createMiddleware } from "hono/factory"

import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"

export const validateApiRequest = createMiddleware<AppContext>(
  async (c, next) => {
    if (c.req.path.startsWith("/api/v1/")) {
      const params = new URL(c.req.url).searchParams
      const seen = new Set<string>()
      for (const key of params.keys()) {
        if (seen.has(key) || seen.size >= 24)
          throw ApiError.badRequest("অনুরোধের ফিল্টারগুলো সঠিক নয়।")
        seen.add(key)
      }
      if (Number(params.get("page")) > 1000)
        throw ApiError.badRequest("অনুরোধের পৃষ্ঠা সীমার বাইরে।")
    }
    if (
      c.req.raw.body &&
      ["POST", "PUT", "PATCH", "DELETE"].includes(c.req.method)
    ) {
      const type = c.req
        .header("content-type")
        ?.split(";")[0]
        .trim()
        .toLowerCase()
      const upload = c.req.path === "/api/v1/admin/files/upload"
      const authForm =
        (c.req.path.startsWith("/api/auth/") ||
          c.req.path === "/api/v1/mobile-auth/authorize") &&
        type === "application/x-www-form-urlencoded"
      const photo =
        c.req.path === "/api/v1/donor-card/cutout" && type === "image/jpeg"
      if (!upload && !photo && type !== "application/json" && !authForm) {
        throw new ApiError({
          statusCode: 415,
          code: "UNSUPPORTED_MEDIA_TYPE",
          message: "অনুরোধের বিষয়বস্তুর ধরন গ্রহণযোগ্য নয়।",
        })
      }
      if (authForm) {
        const fields = new Set<string>()
        for (const key of (await c.req.formData()).keys()) {
          if (fields.has(key) || fields.size >= 24)
            throw ApiError.badRequest("অনুরোধের তথ্যগুলো সঠিক নয়।")
          fields.add(key)
        }
      }
    }
    await next()
  },
)
