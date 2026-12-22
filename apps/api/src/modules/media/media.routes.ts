import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import { createErrorResponseSchema } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { uuidParamSchema } from "../../validators/common.validator"
import { loadPublicMedia, mediaEtag } from "./media.service"

const mediaRouter = new OpenAPIHono<AppContext>({ defaultHook })

const getPublicMediaRoute = createRoute({
  method: "get",
  path: "/{id}",
  operationId: "getPublicMedia",
  tags: ["Media"],
  summary: "Retrieve an approved public doctor, facility, or hospital photo",
  request: { params: uuidParamSchema },
  responses: {
    200: {
      description: "Public media bytes",
      content: {
        "image/jpeg": { schema: { type: "string", format: "binary" } },
        "image/png": { schema: { type: "string", format: "binary" } },
        "image/webp": { schema: { type: "string", format: "binary" } },
      },
    },
    304: { description: "Not modified" },
    404: createErrorResponseSchema("ফাইল খুঁজে পাওয়া যায়নি।"),
  },
})

mediaRouter.openapi(
  getPublicMediaRoute,
  catchAsyncWithDb<typeof getPublicMediaRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const { record, object } = await loadPublicMedia(c.get("db")!, c.env, id)
    const etag = mediaEtag(record.id, record.sizeBytes)
    c.header("ETag", etag)
    c.header("Cache-Control", "public, max-age=120")
    c.header("X-Content-Type-Options", "nosniff")
    if (c.req.header("If-None-Match") === etag) return c.body(null, 304)
    return c.body(object.body, 200, {
      "Content-Type": record.mimeType,
      "Content-Disposition": "inline",
    })
  }),
)

export default mediaRouter
