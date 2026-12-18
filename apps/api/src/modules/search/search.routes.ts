import { SearchResultItemSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
} from "../../utils/apiResponse"
import * as searchController from "./search.controller"
import { SearchQuerySchema } from "./search.validation"

export const searchDirectoryRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "searchDirectory",
  tags: ["Search"],
  summary:
    "Search published hospitals, clinics, blood banks, pharmacies, doctors, tests, ambulances, and emergency contacts",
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

searchRouter.openapi(searchDirectoryRoute, searchController.searchAll)

export default searchRouter
