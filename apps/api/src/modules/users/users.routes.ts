import { MeUserDtoSchema, UpdateMeSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../lib/auth/auth.config"
import { requireAuth } from "../../middleware/authentication"
import { limitAccountWrites } from "../../middleware/community-write-limit"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
} from "../../utils/apiResponse"
import { getMyContributions } from "../contributions/contributions.controller"
import { listMyContributionsRoute } from "../contributions/contributions.routes"
import { getMyReviews } from "../reviews/reviews.controller"
import { listMyReviewsRoute } from "../reviews/reviews.routes"
import * as usersController from "./users.controller"

export const getMeRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "getCurrentUser",
  security: sessionSecurity,
  tags: ["Users"],
  summary: "Get current authenticated user profile",
  middleware: [requireAuth] as const,
  responses: {
    200: createApiResponseSchema(MeUserDtoSchema, "ব্যবহারকারীর প্রোফাইল"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অ্যাকাউন্ট স্থগিত।"),
  },
})

export const patchMeRoute = createRoute({
  method: "patch",
  path: "/",
  operationId: "updateCurrentUser",
  security: sessionSecurity,
  tags: ["Users"],
  summary: "Update current user display name",
  middleware: [requireAuth, limitAccountWrites] as const,
  request: {
    body: {
      required: true,
      content: {
        "application/json": { schema: UpdateMeSchema },
      },
    },
  },
  responses: {
    200: createApiResponseSchema(MeUserDtoSchema, "প্রোফাইল আপডেট সফল"),
    400: createErrorResponseSchema("ভুল তথ্য প্রদান করা হয়েছে।"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অ্যাকাউন্ট স্থগিত।"),
    429: createErrorResponseSchema("খুব দ্রুত অনেকবার চেষ্টা হয়েছে।"),
  },
})

export const deleteMeRoute = createRoute({
  method: "delete",
  path: "/",
  operationId: "deleteCurrentUser",
  security: sessionSecurity,
  tags: ["Users"],
  summary: "Delete the own account and everything written with it",
  middleware: [requireAuth, limitAccountWrites] as const,
  responses: {
    200: createApiResponseSchema(
      z.object({ done: z.literal(true) }),
      "অ্যাকাউন্ট মুছে ফেলা হয়েছে",
    ),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অ্যাডমিন অ্যাকাউন্ট মোছা যায় না।"),
    429: createErrorResponseSchema("খুব দ্রুত অনেকবার চেষ্টা হয়েছে।"),
  },
})

const usersRouter = new OpenAPIHono<AppContext>({ defaultHook })

usersRouter.openapi(getMeRoute, usersController.getMe)
usersRouter.openapi(patchMeRoute, usersController.patchMe)
usersRouter.openapi(deleteMeRoute, usersController.deleteMe)
usersRouter.openapi(
  createRoute({
    ...listMyReviewsRoute,
    path: "/reviews",
    operationId: "listCurrentUserReviews",
  }),
  getMyReviews,
)
usersRouter.openapi(
  createRoute({
    ...listMyContributionsRoute,
    path: "/contributions",
    operationId: "listCurrentUserContributions",
  }),
  getMyContributions,
)

export default usersRouter
