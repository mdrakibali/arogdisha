import {
  ContributionDetailSchema,
  ContributionSubmissionSchema,
  ContributionSummarySchema,
  ContributionUpdateSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { sessionSecurity } from "../../lib/auth/auth.config"
import { requireAuth } from "../../middleware/authentication"
import { limitCommunityWrites } from "../../middleware/community-write-limit"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
} from "../../utils/apiResponse"
import { uuidParamSchema } from "../../validators/common.validator"
import * as contributionsController from "./contributions.controller"
import { MyContributionsQuerySchema } from "./contributions.validation"

export const submitContributionRoute = createRoute({
  method: "post",
  path: "/",
  operationId: "submitContribution",
  security: sessionSecurity,
  tags: ["Contributions"],
  summary:
    "Submit a new entity or correction proposal (staged revision, PENDING)",
  middleware: [requireAuth, limitCommunityWrites] as const,
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: ContributionSubmissionSchema } },
    },
  },
  responses: {
    429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
    201: createApiResponseSchema(ContributionDetailSchema, "অবদান জমা হয়েছে"),
    400: createErrorResponseSchema("ভুল বা অননুমোদিত তথ্য প্রদান করা হয়েছে।"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    404: createErrorResponseSchema("প্রকাশিত সংশ্লিষ্ট রেকর্ড খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("মূল রেকর্ড ইতিমধ্যে পরিবর্তিত হয়েছে।"),
  },
})

export const listMyContributionsRoute = createRoute({
  method: "get",
  path: "/me",
  operationId: "listMyContributions",
  security: sessionSecurity,
  tags: ["Account Activity"],
  summary: "List current authenticated user's contributions",
  middleware: [requireAuth] as const,
  request: { query: MyContributionsQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      ContributionSummarySchema,
      "আমার অবদান তালিকা",
    ),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  },
})

export const getMyContributionByIdRoute = createRoute({
  method: "get",
  path: "/{id}",
  operationId: "getMyContributionById",
  security: sessionSecurity,
  tags: ["Contributions"],
  summary: "Get own contribution and staged revision details",
  middleware: [requireAuth] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(ContributionDetailSchema, "অবদানের তথ্য"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
    404: createErrorResponseSchema("অবদান খুঁজে পাওয়া যায়নি।"),
  },
})

export const updateMyContributionRoute = createRoute({
  method: "patch",
  path: "/{id}",
  operationId: "updateMyContribution",
  security: sessionSecurity,
  tags: ["Contributions"],
  summary: "Edit own pending/draft contribution",
  middleware: [requireAuth, limitCommunityWrites] as const,
  request: {
    params: uuidParamSchema,
    body: {
      required: true,
      content: { "application/json": { schema: ContributionUpdateSchema } },
    },
  },
  responses: {
    429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
    200: createApiResponseSchema(
      ContributionDetailSchema,
      "অবদান হালনাগাদ হয়েছে",
    ),
    400: createErrorResponseSchema("ভুল বা অননুমোদিত তথ্য প্রদান করা হয়েছে।"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
    404: createErrorResponseSchema("অবদান খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("এই অবস্থায় সম্পাদনা করা যাবে না।"),
  },
})

export const withdrawMyContributionRoute = createRoute({
  method: "post",
  path: "/{id}/withdraw",
  operationId: "withdrawMyContribution",
  security: sessionSecurity,
  tags: ["Contributions"],
  summary: "Withdraw own pending/draft contribution",
  middleware: [requireAuth, limitCommunityWrites] as const,
  request: { params: uuidParamSchema },
  responses: {
    429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
    200: createApiResponseSchema(
      ContributionSummarySchema,
      "অবদান প্রত্যাহার হয়েছে",
    ),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
    409: createErrorResponseSchema("এই অবস্থায় প্রত্যাহার করা যাবে না।"),
  },
})

const contributionsRouter = new OpenAPIHono<AppContext>({ defaultHook })

contributionsRouter.openapi(
  submitContributionRoute,
  contributionsController.postContribution,
)
contributionsRouter.openapi(
  listMyContributionsRoute,
  contributionsController.getMyContributions,
)
contributionsRouter.openapi(
  getMyContributionByIdRoute,
  contributionsController.getMyContributionDetail,
)
contributionsRouter.openapi(
  updateMyContributionRoute,
  contributionsController.patchMyContribution,
)
contributionsRouter.openapi(
  withdrawMyContributionRoute,
  contributionsController.postWithdrawContribution,
)

export default contributionsRouter
