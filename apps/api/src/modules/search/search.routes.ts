import { SearchResultItemSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { dbMiddleware } from "../../middleware/db.middleware"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../utils/apiResponse"
import { catchAsync } from "../../utils/catchAsync"
import { searchDirectory } from "./search.service"
import { SearchQuerySchema } from "./search.validation"

export const searchDirectoryRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "searchDirectory",
  tags: ["Search"],
  summary: "Search published hospitals, clinics, doctors, and diagnostic tests",
  middleware: [dbMiddleware] as const,
  request: {
    query: SearchQuerySchema,
  },
  responses: {
    200: createApiResponseSchema(
      z.array(SearchResultItemSchema),
      "অনুসন্ধানের ফলাফল",
    ),
    400: createErrorResponseSchema("অবৈধ অনুসন্ধান প্যারামিটার"),
  },
})

const searchRouter = new OpenAPIHono<AppContext>({ defaultHook })

searchRouter.openapi(
  searchDirectoryRoute,
  catchAsync<typeof searchDirectoryRoute, AppContext>(async (c) => {
    const db = c.get("db")!
    const query = c.req.valid("query")
    const items = await searchDirectory(db, query)
    return sendResponse(c, {
      statusCode: 200,
      message: "অনুসন্ধানের ফলাফল পাওয়া গেছে।",
      data: items,
    })
  }),
)

export default searchRouter
