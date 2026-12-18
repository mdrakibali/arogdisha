import { MeUserDtoSchema, UpdateMeSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { requireAuth } from "../../middleware/authentication"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
} from "../../utils/apiResponse"
import * as usersController from "./users.controller"

export const getMeRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "getCurrentUser",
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
  tags: ["Users"],
  summary: "Update current user display name",
  middleware: [requireAuth] as const,
  request: {
    body: {
      content: {
        "application/json": { schema: UpdateMeSchema },
      },
    },
  },
  responses: {
    200: createApiResponseSchema(MeUserDtoSchema, "প্রোফাইল হালনাগাদ সফল"),
    400: createErrorResponseSchema("ভুল তথ্য প্রদান করা হয়েছে।"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  },
})

export const deleteMeRoute = createRoute({
  method: "delete",
  path: "/",
  operationId: "deleteCurrentUser",
  tags: ["Users"],
  summary: "Anonymize and deactivate current user account",
  middleware: [requireAuth] as const,
  responses: {
    200: createApiResponseSchema(z.null(), "অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  },
})

const usersRouter = new OpenAPIHono<AppContext>({ defaultHook })

usersRouter.openapi(getMeRoute, usersController.getMe)
usersRouter.openapi(patchMeRoute, usersController.patchMe)
usersRouter.openapi(deleteMeRoute, usersController.deleteMe)

export default usersRouter

