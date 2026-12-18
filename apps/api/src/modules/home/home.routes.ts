import { HomeSummarySchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import { createApiResponseSchema } from "../../utils/apiResponse"
import * as homeController from "./home.controller"

export const getHomeSummaryRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "getHomeSummary",
  tags: ["Home"],
  summary:
    "Get bounded public homepage directory counts, upazilas, and emergency contacts",
  responses: {
    200: createApiResponseSchema(HomeSummarySchema, "হোমপেজ সারসংক্ষেপ"),
  },
})

const homeRouter = new OpenAPIHono<AppContext>({ defaultHook })

homeRouter.openapi(getHomeSummaryRoute, homeController.fetchHomeSummary)

export default homeRouter
