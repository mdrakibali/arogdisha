import { AdminChamberMutationSchema } from "@arogdisha/contracts"
import {
  AdminChamberDeactivateResultSchema,
  AdminChamberInputSchema,
  AdminChamberItemSchema,
  AdminChamberUpdateSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import { uuidParamSchema } from "../../../validators/common.validator"
import { createAdminChamber } from "./admin-chambers.service"
import {
  deactivateAdminChamber,
  updateAdminChamber,
} from "./admin-chambers-update.service"

const adminChambersRouter = new OpenAPIHono<AppContext>({ defaultHook })
const notFound = createErrorResponseSchema("চেম্বার খুঁজে পাওয়া যায়নি।")

const createChamberRoute = createRoute({
  method: "post",
  path: "/chambers",
  operationId: "createAdminChamber",
  security: sessionSecurity,
  tags: ["Admin Chambers"],
  summary: "Create a doctor chamber with Asia/Dhaka schedule slots",
  middleware: [requirePermission("doctor:manage")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminChamberInputSchema } },
    },
  },
  responses: {
    201: createApiResponseSchema(
      AdminChamberMutationSchema,
      "চেম্বার তৈরি হয়েছে",
    ),
  },
})

const updateChamberRoute = createRoute({
  method: "patch",
  path: "/chambers/{id}",
  operationId: "updateAdminChamber",
  security: sessionSecurity,
  tags: ["Admin Chambers"],
  summary:
    "Update a chamber; a provided slots array replaces the weekly schedule",
  middleware: [requirePermission("doctor:manage")] as const,
  request: {
    params: uuidParamSchema,
    body: {
      content: { "application/json": { schema: AdminChamberUpdateSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminChamberItemSchema,
      "চেম্বার হালনাগাদ হয়েছে",
    ),
    404: notFound,
  },
})

const deactivateChamberRoute = createRoute({
  method: "delete",
  path: "/chambers/{id}",
  operationId: "deactivateAdminChamber",
  security: sessionSecurity,
  tags: ["Admin Chambers"],
  summary: "Deactivate a chamber (soft removal; clears primary flag)",
  middleware: [requirePermission("doctor:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      AdminChamberDeactivateResultSchema,
      "চেম্বার নিষ্ক্রিয় হয়েছে",
    ),
    404: notFound,
  },
})

adminChambersRouter.openapi(
  createChamberRoute,
  catchAsyncWithDb<typeof createChamberRoute>(async (c) => {
    const data = await createAdminChamber(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 201,
      message: "চেম্বার যুক্ত হয়েছে।",
      data,
    })
  }),
)

adminChambersRouter.openapi(
  updateChamberRoute,
  catchAsyncWithDb<typeof updateChamberRoute>(async (c) => {
    const data = await updateAdminChamber(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "চেম্বার হালনাগাদ হয়েছে।",
      data,
    })
  }),
)

adminChambersRouter.openapi(
  deactivateChamberRoute,
  catchAsyncWithDb<typeof deactivateChamberRoute>(async (c) => {
    const data = await deactivateAdminChamber(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "চেম্বার নিষ্ক্রিয় হয়েছে।",
      data,
    })
  }),
)

export default adminChambersRouter
