import {
  BloodDonorContactSchema,
  BloodDonorInputSchema,
  BloodDonorQuerySchema,
  MyBloodDonorSchema,
  PublicBloodDonorSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { sessionSecurity } from "../../lib/auth/auth.config"
import { optionalAuth, requireAuth } from "../../middleware/authentication"
import { limitSocialWrites } from "../../middleware/community-write-limit"
import { defaultHook } from "../../middleware/defaultHook"
import { rateLimit } from "../../middleware/rate-limit"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
} from "../../utils/apiResponse"
import { uuidParamSchema } from "../../validators/common.validator"
import * as controller from "./blood-donors.controller"

const tags = ["Blood donors"]
const mine = {
  200: createApiResponseSchema(
    MyBloodDonorSchema.nullable(),
    "আমার রক্তদাতা প্রোফাইল",
  ),
  400: createErrorResponseSchema("ভুল তথ্য প্রদান করা হয়েছে।"),
  401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
}

export const listDonorsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listBloodDonors",
  tags,
  summary: "List available voluntary blood donors, without phone numbers",
  request: { query: BloodDonorQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      PublicBloodDonorSchema,
      "স্বেচ্ছায় রক্তদাতাদের তালিকা",
    ),
  },
})

export const myDonorRoute = createRoute({
  method: "get",
  path: "/me",
  operationId: "getMyDonorProfile",
  security: sessionSecurity,
  tags,
  summary: "Get the donor profile of the current user",
  middleware: [requireAuth] as const,
  responses: mine,
})

export const saveMyDonorRoute = createRoute({
  method: "put",
  path: "/me",
  operationId: "saveMyDonorProfile",
  security: sessionSecurity,
  tags,
  summary: "Join the donor list or change the donor profile",
  middleware: [requireAuth, limitSocialWrites] as const,
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: BloodDonorInputSchema } },
    },
  },
  responses: mine,
})

export const removeMyDonorRoute = createRoute({
  method: "delete",
  path: "/me",
  operationId: "removeMyDonorProfile",
  security: sessionSecurity,
  tags,
  summary: "Leave the donor list and delete the donor profile",
  middleware: [requireAuth, limitSocialWrites] as const,
  responses: mine,
})

export const donorContactRoute = createRoute({
  method: "post",
  path: "/{id}/contact",
  operationId: "openDonorContact",
  tags,
  summary: "Show one donor's number, without a login",
  // A person can call at once; a script cannot copy the whole list quickly.
  middleware: [optionalAuth, rateLimit("contribution")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(BloodDonorContactSchema, "যোগাযোগের নম্বর"),
    404: createErrorResponseSchema("রক্তদাতা খুঁজে পাওয়া যায়নি।"),
    429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
  },
})

const bloodDonorsRouter = new OpenAPIHono<AppContext>({ defaultHook })
bloodDonorsRouter.openapi(listDonorsRoute, controller.getDonors)
bloodDonorsRouter.openapi(myDonorRoute, controller.getMine)
bloodDonorsRouter.openapi(saveMyDonorRoute, controller.putMine)
bloodDonorsRouter.openapi(removeMyDonorRoute, controller.deleteMine)
bloodDonorsRouter.openapi(donorContactRoute, controller.postContact)

export default bloodDonorsRouter
