import {
  NotificationCountSchema,
  NotificationItemSchema,
  NotificationQuerySchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { sessionSecurity } from "../../lib/auth/auth.config"
import { requireAuth } from "../../middleware/authentication"
import { limitAccountWrites } from "../../middleware/community-write-limit"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
  sendPaginatedResponse,
  sendResponse,
} from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import {
  countUnreadNotifications,
  listMyNotifications,
  markMyNotificationsRead,
} from "./notifications.service"

const signedOut = { 401: createErrorResponseSchema("লগইন প্রয়োজন।") }
const unreadCount = createApiResponseSchema(
  NotificationCountSchema,
  "না পড়া নোটিফিকেশনের সংখ্যা",
)
const shared = { security: sessionSecurity, tags: ["Notifications"] }

const countRoute = createRoute({
  ...shared,
  method: "get",
  path: "/unread-count",
  operationId: "countMyUnreadNotifications",
  summary: "Count the unread notifications of the current user",
  middleware: [requireAuth] as const,
  responses: { 200: unreadCount, ...signedOut },
})

const listRoute = createRoute({
  ...shared,
  method: "get",
  path: "/",
  operationId: "listMyNotifications",
  summary: "List the notifications of the current user, newest first",
  middleware: [requireAuth] as const,
  request: { query: NotificationQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      NotificationItemSchema,
      "আমার নোটিফিকেশন",
    ),
    ...signedOut,
  },
})

const readRoute = createRoute({
  ...shared,
  method: "post",
  path: "/read",
  operationId: "markMyNotificationsRead",
  summary: "Mark every notification of the current user as read",
  middleware: [requireAuth, limitAccountWrites] as const,
  responses: {
    200: unreadCount,
    ...signedOut,
    429: createErrorResponseSchema("খুব দ্রুত অনেকবার চেষ্টা হয়েছে।"),
  },
})

const notificationsRouter = new OpenAPIHono<AppContext>({ defaultHook })

notificationsRouter.openapi(
  countRoute,
  catchAsyncWithDb<typeof countRoute>(async (c) =>
    sendResponse(c, {
      statusCode: 200,
      message: "নোটিফিকেশনের সংখ্যা পাওয়া গেছে।",
      data: await countUnreadNotifications(c.get("db")!, c.get("user")!.id),
    }),
  ),
)
notificationsRouter.openapi(
  listRoute,
  catchAsyncWithDb<typeof listRoute>(async (c) => {
    const { items, meta } = await listMyNotifications(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("query"),
    )
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "নোটিফিকেশন পাওয়া গেছে।",
      data: items,
      meta,
    })
  }),
)
notificationsRouter.openapi(
  readRoute,
  catchAsyncWithDb<typeof readRoute>(async (c) => {
    await markMyNotificationsRead(c.get("db")!, c.get("user")!.id)
    return sendResponse(c, {
      statusCode: 200,
      message: "সব নোটিফিকেশন পড়া হয়েছে।",
      data: { unread: 0 },
    })
  }),
)

export default notificationsRouter
