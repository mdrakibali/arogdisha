import { HomeSummarySchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import { createApiResponseSchema, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { getHomeSummary } from "./home.service"

const homeRouter = new OpenAPIHono<AppContext>({ defaultHook })

const getHomeSummaryRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "getHomeSummary",
  tags: ["Home"],
  summary: "Get bounded public homepage directory counts, upazilas, and emergency contacts",
  responses: {
    200: createApiResponseSchema(HomeSummarySchema, "হোমপেজ সারসংক্ষেপ"),
  },
})

homeRouter.openapi(
  getHomeSummaryRoute,
  catchAsyncWithDb<typeof getHomeSummaryRoute>(async (c) => {
    const data = await getHomeSummary(c.get("db")!)
    return sendResponse(c, {
      statusCode: 200,
      message: "হোমপেজ তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

export default homeRouter
