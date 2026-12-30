import {
  AdminCommunityDecisionSchema,
  AdminCommunityItemSchema,
  AdminCommunityQuerySchema,
  CommunityTargetSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
  sendPaginatedResponse,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import {
  decideCommunityContent,
  listCommunityForReview,
} from "./admin-community.service"

const tags = ["Admin Community"]
const denied = {
  401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  403: createErrorResponseSchema("অনুমতি নেই।"),
}

const listRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listAdminCommunity",
  security: sessionSecurity,
  tags,
  summary: "List community posts and comments, most reported first",
  request: { query: AdminCommunityQuerySchema },
  responses: {
    ...denied,
    200: createPaginatedApiResponseSchema(
      AdminCommunityItemSchema,
      "পোস্ট ও মন্তব্যের তালিকা",
    ),
  },
})

const decideRoute = createRoute({
  method: "patch",
  path: "/{targetType}/{id}",
  operationId: "decideAdminCommunity",
  security: sessionSecurity,
  tags,
  summary: "Show or hide a community post or comment",
  request: {
    params: z.object({ targetType: CommunityTargetSchema, id: z.uuid() }),
    body: {
      required: true,
      content: { "application/json": { schema: AdminCommunityDecisionSchema } },
    },
  },
  responses: {
    ...denied,
    200: createApiResponseSchema(
      AdminCommunityDecisionSchema,
      "সিদ্ধান্ত সংরক্ষিত হয়েছে",
    ),
    404: createErrorResponseSchema("লেখাটি খুঁজে পাওয়া যায়নি।"),
  },
})

const adminCommunityRouter = new OpenAPIHono<AppContext>({ defaultHook })

adminCommunityRouter.openapi(
  listRoute,
  catchAsyncWithDb<typeof listRoute>(async (c) => {
    const result = await listCommunityForReview(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("query"),
    )
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "পোস্ট ও মন্তব্য পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)
adminCommunityRouter.openapi(
  decideRoute,
  catchAsyncWithDb<typeof decideRoute>(async (c) => {
    const { targetType, id } = c.req.valid("param")
    const data = c.req.valid("json")
    await decideCommunityContent(
      c.get("db")!,
      c.get("user")!,
      targetType,
      id,
      data.status,
    )
    return sendResponse(c, {
      statusCode: 200,
      message:
        data.status === "HIDDEN"
          ? "লেখাটি লুকানো হয়েছে।"
          : "লেখাটি আবার দেখা যাচ্ছে।",
      data,
    })
  }),
)

export default adminCommunityRouter
