import {
  SavedEntityTypeSchema,
  SavedItemInputSchema,
  SavedItemSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../lib/auth/auth.config"
import { requireAuth } from "../../middleware/authentication"
import { limitSocialWrites } from "../../middleware/community-write-limit"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import {
  listMySavedItems,
  removeSavedItem,
  saveItem,
} from "./saved-items.service"

const responses = {
  200: createApiResponseSchema(z.array(SavedItemSchema), "আমার সেভ করা তালিকা"),
  401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  404: createErrorResponseSchema("তথ্যটি খুঁজে পাওয়া যায়নি।"),
  409: createErrorResponseSchema("তালিকা পূর্ণ।"),
}

const listRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listMySavedItems",
  security: sessionSecurity,
  tags: ["Saved items"],
  summary: "List the doctors and places the current user saved",
  middleware: [requireAuth] as const,
  responses,
})

const saveRoute = createRoute({
  method: "put",
  path: "/",
  operationId: "saveItem",
  security: sessionSecurity,
  tags: ["Saved items"],
  summary: "Save a public doctor or place for the current user",
  middleware: [requireAuth, limitSocialWrites] as const,
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: SavedItemInputSchema } },
    },
  },
  responses,
})

const removeRoute = createRoute({
  method: "delete",
  path: "/{entityType}/{id}",
  operationId: "removeSavedItem",
  security: sessionSecurity,
  tags: ["Saved items"],
  summary: "Remove a saved doctor or place of the current user",
  middleware: [requireAuth, limitSocialWrites] as const,
  request: {
    params: z.object({ entityType: SavedEntityTypeSchema, id: z.uuid() }),
  },
  responses,
})

const savedItemsRouter = new OpenAPIHono<AppContext>({ defaultHook })

savedItemsRouter.openapi(
  listRoute,
  catchAsyncWithDb<typeof listRoute>(async (c) =>
    sendResponse(c, {
      statusCode: 200,
      message: "সেভ করা তালিকা পাওয়া গেছে।",
      data: await listMySavedItems(c.get("db")!, c.get("user")!.id),
    }),
  ),
)
savedItemsRouter.openapi(
  saveRoute,
  catchAsyncWithDb<typeof saveRoute>(async (c) => {
    const userId = c.get("user")!.id
    await saveItem(c.get("db")!, userId, c.req.valid("json"))
    return sendResponse(c, {
      statusCode: 200,
      message: "সেভ করা হয়েছে।",
      data: await listMySavedItems(c.get("db")!, userId),
    })
  }),
)
savedItemsRouter.openapi(
  removeRoute,
  catchAsyncWithDb<typeof removeRoute>(async (c) => {
    const userId = c.get("user")!.id
    const { entityType, id } = c.req.valid("param")
    await removeSavedItem(c.get("db")!, userId, entityType, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "তালিকা থেকে সরানো হয়েছে।",
      data: await listMySavedItems(c.get("db")!, userId),
    })
  }),
)

export default savedItemsRouter
