import { NotificationListSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { sessionSecurity } from "../../lib/auth/auth.config"
import { requireAuth } from "../../middleware/authentication"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import {
  listMyNotifications,
  markMyNotificationsRead,
} from "./notifications.service"

const responses = {
  200: createApiResponseSchema(NotificationListSchema, "আমার নোটিফিকেশন"),
  401: createErrorResponseSchema("লগইন প্রয়োজন।"),
}

const listRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listMyNotifications",
  security: sessionSecurity,
  tags: ["Notifications"],
  summary: "List the newest notifications of the current user",
  middleware: [requireAuth] as const,
  responses,
})

const readRoute = createRoute({
  method: "post",
  path: "/read",
  operationId: "markMyNotificationsRead",
  security: sessionSecurity,
  tags: ["Notifications"],
  summary: "Mark every notification of the current user as read",
  middleware: [requireAuth] as const,
  responses,
})

const notificationsRouter = new OpenAPIHono<AppContext>({ defaultHook })

notificationsRouter.openapi(
  listRoute,
  catchAsyncWithDb<typeof listRoute>(async (c) =>
    sendResponse(c, {
      statusCode: 200,
      message: "নোটিফিকেশন পাওয়া গেছে।",
      data: await listMyNotifications(c.get("db")!, c.get("user")!.id),
    }),
  ),
)
notificationsRouter.openapi(
  readRoute,
  catchAsyncWithDb<typeof readRoute>(async (c) => {
    const userId = c.get("user")!.id
    await markMyNotificationsRead(c.get("db")!, userId)
    return sendResponse(c, {
      statusCode: 200,
      message: "সব নোটিফিকেশন পড়া হয়েছে।",
      data: await listMyNotifications(c.get("db")!, userId),
    })
  }),
)

export default notificationsRouter
